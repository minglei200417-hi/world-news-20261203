"""End-to-end checks for the standard-library edition program."""

from hashlib import sha256
import json
import os
from pathlib import Path
from struct import unpack_from
import subprocess
import sys
from tempfile import TemporaryDirectory
from zlib import crc32, decompress


ROOT = Path(__file__).resolve().parent


def run(*args, search=None):
    env = os.environ.copy()
    env.pop("PYTHONPATH", None)
    if search is not None:
        env["PYTHONPATH"] = str(search)
    return subprocess.check_output(
        [sys.executable, "-P", "-s", "-B", str(ROOT / "main.py"), *args],
        cwd=ROOT.parent,
        env=env,
    )


def output(feed, target, *, search=None):
    run("--input-dir", str(feed), "--output-dir", str(target), search=search)
    assert sorted(p.name for p in target.iterdir()) == ["entry.png"]
    return (target / "entry.png").read_bytes()


def validate_png(data):
    assert 0 < len(data) <= 1_048_576
    assert data.startswith(b"\x89PNG\r\n\x1a\n")
    chunks = {}
    offset = 8
    while offset < len(data):
        length, kind = unpack_from(">I4s", data, offset)
        start = offset + 8
        end = start + length
        payload = data[start:end]
        assert unpack_from(">I", data, end)[0] == crc32(kind + payload)
        chunks.setdefault(kind, []).append(payload)
        offset = end + 4
    assert offset == len(data)
    assert list(chunks) == [b"IHDR", b"IDAT", b"IEND"]
    assert chunks[b"IEND"] == [b""]
    width, height, depth, mode, compression, filter_mode, interlace = unpack_from(
        ">IIBBBBB", chunks[b"IHDR"][0]
    )
    assert 0 < max(width, height) <= 1024 and .5 <= width / height <= 2
    assert (depth, mode, compression, filter_mode, interlace) == (8, 2, 0, 0, 0)
    raw = decompress(b"".join(chunks[b"IDAT"]))
    stride = 1 + 3 * width
    assert len(raw) == height * stride
    assert set(raw[::stride]) <= {0, 1, 2, 3, 4}
    return f"{width}x{height} | {len(data):,} B | SHA256 {sha256(data).hexdigest()}"


def main():
    with TemporaryDirectory(prefix=".edition-test-", dir=ROOT) as work:
        sandbox = Path(work)
        feed = sandbox / "input"
        target = sandbox / "output"
        default = output(feed, target)
        assert default == output(feed, target)
        print("No inputs:", validate_png(default))

        feed.mkdir()
        md = feed / "news.md"
        js = feed / "news.json"
        md.write_text(
            "# Test issue\n## [Flood barriers open](https://example.org/barriers)\n"
            "Crews completed the last gate.\nDesk: City\n"
            "## Library extends opening hours\nThe library stays open to eight.\n",
            encoding="utf-8",
        )
        md_only = output(feed, target)
        assert md_only != default
        validate_png(md_only)
        js.write_text(json.dumps({"stories": [
            {"headline": "Flood barriers open.", "desk": "Infrastructure"},
            {"title": "Comet survey starts tonight", "category": "Space", "summary": "Observations start at dusk."},
        ]}), encoding="utf-8")

        combined = output(feed, target)
        assert combined == output(feed, target)
        shadow = sandbox / "shadow"
        shadow.mkdir()
        for name in ("edition", "printshop", "_signal_edition", "_signal_printshop"):
            (shadow / f"{name}.py").write_text(
                'raise AssertionError("A PYTHONPATH decoy was imported")\n', encoding="utf-8"
            )
        assert combined == output(feed, target, search=shadow)
        assert combined not in (md_only, default)
        print("Both inputs:", validate_png(combined))
        dispatches = json.loads(run("--input-dir", str(feed), "--inspect-inputs"))
        assert dispatches[0] == {
            "headline": "Flood barriers open.",
            "brief": "Crews completed the last gate.",
            "desk": "Infrastructure",
            "url": "https://example.org/barriers",
        }
        assert [s["headline"] for s in dispatches[1:]] == [
            "Comet survey starts tonight", "Library extends opening hours",
        ]

        md.unlink()
        json_only = output(feed, target)
        assert json_only not in (md_only, combined, default)
        validate_png(json_only)
        js.write_text("{invalid", encoding="utf-8")
        assert output(feed, target) == default
        print("PASS: -P -s from outside the repository, project-local imports despite PYTHONPATH decoys, "
              "optional feeds, PNG integrity, output limits and exact repeats")


if __name__ == "__main__":
    main()
