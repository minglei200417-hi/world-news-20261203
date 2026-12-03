"""Prepare the optional news feeds for the edition's renderer."""

import argparse
from dataclasses import asdict, dataclass, replace
from importlib.util import module_from_spec, spec_from_file_location
import json
from pathlib import Path
import re
import sys
import unicodedata


@dataclass(frozen=True, slots=True)
class Dispatch:
    headline: str
    brief: str = ""
    desk: str = ""
    url: str = ""


INPUT_LIMIT = 1_000_000
HEADING = re.compile(r"^(#{1,6})[ \t]+(.+?)(?:[ \t]+#+)?$")
LINK = re.compile(r"\[([^\]]+)\]\((https?://[^\s)]+)\)")
FENCE = re.compile(r"^(\x60{3,}|~{3,})")


def read_optional(path: Path) -> str:
    try:
        with path.open("r", encoding="utf-8-sig", errors="replace") as feed:
            content = feed.read(INPUT_LIMIT + 1)
    except FileNotFoundError:
        return ""
    return content if len(content) <= INPUT_LIMIT else ""


def single_line(value: object) -> str:
    return " ".join(value.split()) if isinstance(value, str) else ""


def from_json(raw: str) -> list[Dispatch]:
    try:
        rows = json.loads(raw)
    except (ValueError, RecursionError):
        return []
    if isinstance(rows, dict):
        rows = rows.get("stories", rows.get("articles"))
    if not isinstance(rows, list):
        return []

    items = []
    for row in rows:
        if not isinstance(row, dict):
            continue
        headline = single_line(row.get("headline")) or single_line(row.get("title"))
        if headline:
            items.append(Dispatch(
                headline=headline,
                brief=single_line(row.get("summary")) or single_line(row.get("description")),
                desk=single_line(row.get("desk")) or single_line(row.get("category")),
                url=single_line(row.get("url")),
            ))
    return items


def from_markdown(raw: str) -> list[Dispatch]:
    """Use the issue's subheadings as dispatch boundaries."""
    items: list[Dispatch] = []
    active: Dispatch | None = None
    paragraphs: list[str] = []
    fence = ""

    def finish() -> None:
        if active is not None:
            items.append(replace(active, brief=single_line(" ".join(paragraphs))))
        paragraphs.clear()

    for raw_line in raw.splitlines():
        line = raw_line.strip()
        marker = FENCE.match(line)
        if fence:
            if marker and marker[0].startswith(fence) and not line[marker.end():]:
                fence = ""
            continue
        if marker:
            fence = marker[0]
            continue
        heading = HEADING.fullmatch(line)
        if heading:
            finish()
            active = None
            if len(heading[1]) > 1:
                title = heading[2]
                link = LINK.fullmatch(title)
                active = Dispatch(link[1], url=link[2]) if link else Dispatch(title)
            continue
        if active is None or not line or re.fullmatch(r"[-*_]{3,}", line):
            continue
        label, colon, value = line.partition(":")
        if colon and label.casefold() == "desk":
            active = replace(active, desk=single_line(value))
        else:
            paragraphs.append(LINK.sub(r"\1", line))

    finish()
    return items


def identity(headline: str) -> tuple[str, ...]:
    folded = unicodedata.normalize("NFKC", headline).casefold()
    return tuple(re.findall(r"[^\W_]+", folded))


def load_dispatches(input_dir: Path) -> list[Dispatch]:
    """Keep JSON order, fill missing fields from Markdown, then append its extras."""
    structured = from_json(read_optional(input_dir / "news.json"))
    notes = from_markdown(read_optional(input_dir / "news.md"))
    index: dict[tuple[str, ...], Dispatch] = {}
    for item in structured + notes:
        key = identity(item.headline)
        if not key:
            continue
        previous = index.get(key)
        if previous is None:
            index[key] = item
        else:
            index[key] = replace(
                previous,
                brief=previous.brief or item.brief,
                desk=previous.desk or item.desk,
                url=previous.url or item.url,
            )
    return list(index.values())


def load_local_module(filename: str):
    """Load a sibling from the entrypoint directory without changing sys.path."""
    project = Path(__file__).resolve().parent
    path = project / filename
    name = "_signal_" + path.stem
    spec = spec_from_file_location(name, path)
    if spec is None or spec.loader is None:
        raise ImportError(f"Cannot load the bundled module {filename}")
    module = module_from_spec(spec)
    sys.modules[name] = module
    try:
        spec.loader.exec_module(module)
    except BaseException:
        del sys.modules[name]
        raise
    return module


def main() -> None:
    parser = argparse.ArgumentParser(description="Draw The Signal world briefing as a PNG")
    parser.add_argument("--input-dir", type=Path, default=Path("/input"))
    parser.add_argument("--output-dir", type=Path, default=Path("/output"))
    parser.add_argument("--inspect-inputs", action="store_true")
    options = parser.parse_args()
    stories = load_dispatches(options.input_dir)
    if options.inspect_inputs:
        print(json.dumps([asdict(story) for story in stories], indent=2))
        return
    load_local_module("printshop.py")
    edition = load_local_module("edition.py")
    png = edition.render(stories)
    if len(png) > 1_048_576:
        raise RuntimeError("Edition exceeds the 1 MiB PNG limit")
    options.output_dir.mkdir(parents=True, exist_ok=True)
    (options.output_dir / "entry.png").write_bytes(png)


if __name__ == "__main__":
    main()
