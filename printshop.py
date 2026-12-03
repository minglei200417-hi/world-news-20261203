"""Small RGB raster and reader for the bundled quadratic TrueType outlines."""

from functools import lru_cache
from math import ceil, cos, floor, hypot, pi, sin
from struct import pack, unpack_from
from zlib import compress, crc32


def rgb(value):
    return bytes.fromhex(value)


class Sheet:
    def __init__(self, width, height, background):
        self.width = width
        self.height = height
        self.pitch = width * 3
        self.pixels = bytearray(background * (width * height))

    def rect(self, x, y, w, h, color):
        left, right = max(0, x), min(self.width, x + w)
        if right <= left:
            return
        strip = color * (right - left)
        for iy in range(max(0, y), min(y + h, self.height)):
            address = iy * self.pitch + left * 3
            self.pixels[address:address + len(strip)] = strip

    def cover(self, address, color, fraction):
        if fraction >= 1:
            self.pixels[address:address + 3] = color
        elif fraction > 0:
            for k in range(3):
                old = self.pixels[address + k]
                self.pixels[address + k] = round(old + (color[k] - old) * fraction)

    def shape(self, contours, color):
        """Even-odd polygon fill with four vertical samples and exact span edges."""
        edges = []
        for contour in contours:
            if not contour:
                continue
            a = contour[-1]
            for b in contour:
                if a[1] != b[1]:
                    (x0, y0), (x1, y1) = (a, b) if a[1] < b[1] else (b, a)
                    edges.append((y0, y1, x0, (x1 - x0) / (y1 - y0)))
                a = b
        if not edges:
            return
        top = max(0, floor(min(edge[0] for edge in edges)))
        bottom = min(self.height, ceil(max(edge[1] for edge in edges)))
        for y in range(top, bottom):
            coverage = {}
            for dy in (.125, .375, .625, .875):
                scan = y + dy
                hits = sorted(x + (scan - lo) * slope for lo, hi, x, slope in edges if lo <= scan < hi)
                for l, r in zip(hits[::2], hits[1::2]):
                    for x in range(max(0, floor(l)), min(self.width, ceil(r))):
                        amount = min(x + 1, r) - max(x, l)
                        coverage[x] = coverage.get(x, 0.0) + amount * .25
            for x, amount in coverage.items():
                self.cover(y * self.pitch + x * 3, color, amount)

    def poly(self, points, color):
        self.shape([points], color)

    def stroke(self, points, weight, color):
        for (ax, ay), (bx, by) in zip(points, points[1:]):
            length = hypot(bx - ax, by - ay) or 1
            nx = (ay - by) * weight / (2 * length)
            ny = (bx - ax) * weight / (2 * length)
            self.poly([(ax + nx, ay + ny), (bx + nx, by + ny),
                       (bx - nx, by - ny), (ax - nx, ay - ny)], color)

    def ellipse(self, x, y, rx, ry, color, border=0, turn=0):
        n = max(20, min(100, round(max(rx, ry) * 1.8)))
        sn, cs = sin(turn), cos(turn)
        def oval(a, b):
            coords = [(a * cos(2 * pi * k / n), b * sin(2 * pi * k / n)) for k in range(n)]
            return [(x + u * cs - v * sn, y + u * sn + v * cs) for u, v in coords]
        contours = [oval(rx, ry)]
        if 0 < border < min(rx, ry):
            contours.append(oval(rx - border, ry - border))
        self.shape(contours, color)

    def png(self):
        def chunk(name, value):
            return pack(">I", len(value)) + name + value + pack(">I", crc32(name + value))
        scanlines = bytearray()
        previous = bytes(self.pitch)
        for y in range(self.height):
            line = self.pixels[y * self.pitch:(y + 1) * self.pitch]
            up = bytes((value - previous[i]) & 255 for i, value in enumerate(line))
            sub = bytes(line[:3]) + bytes((value - line[i]) & 255 for i, value in enumerate(line[3:]))
            up_cost = sum(up.translate(_DELTA_MAGNITUDE))
            sub_cost = sum(sub.translate(_DELTA_MAGNITUDE))
            scanlines.extend((b"\x02" + up) if up_cost <= sub_cost else (b"\x01" + sub))
            previous = line
        header = pack(">IIBBBBB", self.width, self.height, 8, 2, 0, 0, 0)
        return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", header)
                + chunk(b"IDAT", compress(scanlines, 9)) + chunk(b"IEND", b""))


_DELTA_MAGNITUDE = bytes(min(i, 256 - i) for i in range(256))


def u16(data, offset):
    return unpack_from(">H", data, offset)[0]


def i16(data, offset):
    return unpack_from(">h", data, offset)[0]


def u32(data, offset):
    return unpack_from(">I", data, offset)[0]


class Letterpress:
    """Read the subset of the TrueType format used by the two local faces."""

    def __init__(self, path):
        d = path.read_bytes()
        self.tables = {}
        for i in range(u16(d, 4)):
            tag, _, offset, size = unpack_from(">4sIII", d, 12 + i * 16)
            self.tables[tag] = d[offset:offset + size]
        head = self.tables[b"head"]
        self.em = u16(head, 18)
        self.long_offsets = bool(i16(head, 50))
        self.metrics_count = u16(self.tables[b"hhea"], 34)
        cmap = self.tables[b"cmap"]
        subtables = [u32(cmap, 8 + 8 * i) for i in range(u16(cmap, 2))]
        self.map4 = next(o for o in subtables if u16(cmap, o) == 4)
        self.map12 = next((o for o in subtables if u16(cmap, o) == 12), None)

    @lru_cache(maxsize=1024)
    def index(self, character):
        d, code = self.tables[b"cmap"], ord(character)
        if self.map12 is not None:
            start = self.map12 + 16
            l, r = 0, u32(d, start - 4)
            while l < r:
                m = (l + r) // 2
                lo, hi, base = unpack_from(">III", d, start + 12 * m)
                if code < lo:
                    r = m
                elif code > hi:
                    l = m + 1
                else:
                    return base + code - lo
        at = self.map4
        n = u16(d, at + 6) // 2
        ends = at + 14
        starts = ends + 2 * n + 2
        delta = starts + 2 * n
        offsets = delta + 2 * n
        for i in range(n):
            if code > u16(d, ends + 2 * i):
                continue
            first = u16(d, starts + 2 * i)
            if code < first:
                return 0
            change = i16(d, delta + 2 * i)
            slot = offsets + 2 * i
            jump = u16(d, slot)
            if not jump:
                return (code + change) & 65535
            base = u16(d, slot + jump + 2 * (code - first))
            return ((base + change) & 65535) if base else 0
        return 0

    def glyph_id(self, character):
        return self.index(character) or self.index("?")

    def advance(self, glyph):
        return u16(self.tables[b"hmtx"], min(glyph, self.metrics_count - 1) * 4)

    @lru_cache(maxsize=1024)
    def outlines(self, glyph):
        positions = self.tables[b"loca"]
        if self.long_offsets:
            start, end = unpack_from(">II", positions, glyph * 4)
        else:
            a, b = unpack_from(">HH", positions, glyph * 2)
            start, end = 2 * a, 2 * b
        if start == end:
            return []
        d = self.tables[b"glyf"][start:end]
        count = i16(d, 0)
        if count < 0:
            return self.components(d)
        if not count:
            return []

        stops = unpack_from(">" + "H" * count, d, 10)
        n = stops[-1] + 1
        pointer = 10 + count * 2
        pointer += 2 + u16(d, pointer)
        flags = []
        while len(flags) < n:
            flag = d[pointer]
            pointer += 1
            repeat = d[pointer] if flag & 8 else 0
            pointer += bool(flag & 8)
            flags.extend([flag] * (1 + repeat))

        def read_axis(short_bit, same_bit):
            nonlocal pointer
            axis, pos = [], 0
            for flag in flags:
                if flag & short_bit:
                    value = d[pointer]
                    pos += value if flag & same_bit else -value
                    pointer += 1
                elif not flag & same_bit:
                    pos += i16(d, pointer)
                    pointer += 2
                axis.append(pos)
            return axis

        xx, yy = read_axis(2, 16), read_axis(4, 32)
        nodes = [(x, y, bool(f & 1)) for x, y, f in zip(xx, yy, flags)]
        starts = [0, *(stop + 1 for stop in stops[:-1])]
        return [nodes[a:b + 1] for a, b in zip(starts, stops)]

    def components(self, d):
        pointer, more, contours = 10, True, []
        while more:
            flags, child = unpack_from(">HH", d, pointer)
            pointer += 4
            words, xy = bool(flags & 1), bool(flags & 2)
            form = (("h" if xy else "H") if words else ("b" if xy else "B"))
            p, q = unpack_from(">" + form * 2, d, pointer)
            pointer += 4 if words else 2
            xx, xy_coeff, yx, yy = 1, 0, 0, 1
            if flags & 8:
                xx = yy = i16(d, pointer) / 16384
                pointer += 2
            elif flags & 64:
                xx, yy = (v / 16384 for v in unpack_from(">hh", d, pointer))
                pointer += 4
            elif flags & 128:
                xx, xy_coeff, yx, yy = (v / 16384 for v in unpack_from(">hhhh", d, pointer))
                pointer += 8
            nodes = [[(xx*x + yx*y, xy_coeff*x + yy*y, on) for x, y, on in c]
                     for c in self.outlines(child)]
            if xy:
                dx, dy = (xx*p + yx*q, xy_coeff*p + yy*q) if flags & 2048 else (p, q)
            else:
                old = [pt for c in contours for pt in c]
                fresh = [pt for c in nodes for pt in c]
                dx, dy = old[p][0] - fresh[q][0], old[p][1] - fresh[q][1]
            contours.extend([[(x + dx, y + dy, on) for x, y, on in c] for c in nodes])
            more = bool(flags & 32)
        return contours

    @lru_cache(maxsize=2048)
    def flattened(self, glyph, size):
        scale = size / self.em
        polygons = []
        for contour in self.outlines(glyph):
            expanded = []
            for i, (x, y, on) in enumerate(contour):
                expanded.append((x * scale, -y * scale, on))
                nx, ny, next_on = contour[(i + 1) % len(contour)]
                if not on and not next_on:
                    expanded.append(((x + nx) * scale / 2, -(y + ny) * scale / 2, True))
            first = next(i for i, (_, _, on) in enumerate(expanded) if on)
            chain = expanded[first:] + expanded[:first + 1]
            polygon = [chain[0][:2]]
            k = 1
            while k < len(chain):
                x, y, on = chain[k]
                if on:
                    polygon.append((x, y))
                    k += 1
                    continue
                a, b = polygon[-1]
                e, f, _ = chain[k + 1]
                steps = max(3, min(18, ceil((hypot(x - a, y - b) + hypot(e - x, f - y)) / 3)))
                for j in range(1, steps + 1):
                    t = j / steps
                    s = 1 - t
                    polygon.append((s*s*a + 2*s*t*x + t*t*e, s*s*b + 2*s*t*y + t*t*f))
                k += 2
            polygons.append(polygon)
        return polygons

    def width(self, text, size, spacing=0):
        return (sum(self.advance(self.glyph_id(c)) for c in text) * size / self.em
                + max(0, len(text) - 1) * spacing)

    def text(self, sheet, text, x, baseline, size, ink, spacing=0):
        for ch in text:
            glyph = self.glyph_id(ch)
            sheet.shape([[(x + a, baseline + b) for a, b in contour]
                         for contour in self.flattened(glyph, size)], ink)
            x += self.advance(glyph) * size / self.em + spacing
