"""The Signal: a 3 December world edition drawn as a two-ink news poster."""

from dataclasses import dataclass
from math import cos, pi, sin
from pathlib import Path

from _signal_printshop import Letterpress, Sheet, rgb


PAPER = rgb("F7F1E4")
INK = rgb("172F35")
MUTED = rgb("375057")
RULE = rgb("BAC2B3")
DARK = rgb("10333C")
WATER = rgb("175764")
FOAM = rgb("7DC4B0")
LIME = rgb("DDF389")
CHALK = rgb("F8F3DD")
CORAL = rgb("FB8E61")


@dataclass(frozen=True, slots=True)
class Story:
    headline: str
    brief: str
    desk: str
    mark: str = "wire"


WORLD = (
    Story("Record El Niño likely to last through March",
          "The WMO puts the chance of El Niño continuing through March 2027 at nearly 100%.",
          "GLOBAL CLIMATE / WMO", "heat"),
    Story("Kim Keon Hee's five-year term upheld",
          "South Korea's top court rejected appeals in the former first lady's bribery case.",
          "SOUTH KOREA / JUSTICE", "court"),
    Story("UN warns of famine risk in three countries",
          "The UN cites a $2.8bn aid gap for Sudan, South Sudan and Somalia.",
          "EAST AFRICA / FOOD SECURITY", "food"),
    Story("Magnitude 5.3 quake off Queensland",
          "It struck near Mackay at 12:21 p.m. local time. No tsunami threat was reported.",
          "AUSTRALIA / EARTH", "quake"),
    Story("Europa Clipper's Earth flyby",
          "NASA scheduled a pass west of Africa to give Europa Clipper a gravity assist.",
          "ATLANTIC / SPACEFLIGHT", "space"),
)


def paste(target, source, x, y):
    for row in range(source.height):
        a = row * source.pitch
        b = (row + y) * target.pitch + 3 * x
        target.pixels[b:b + source.pitch] = source.pixels[a:a + source.pitch]


def line_wrap(font, text, size, width):
    lines, line = [], ""
    for word in text.split():
        joined = f"{line} {word}" if line else word
        if font.width(joined, size) <= width:
            line = joined
        else:
            if line:
                lines.append(line)
            line = ""
            for ch in word:
                if line and font.width(line + ch, size) > width:
                    lines.append(line)
                    line = ch
                else:
                    line += ch
    if line:
        lines.append(line)
    return lines


def fit(font, text, width, line_limit, largest, smallest):
    for size in range(largest, smallest - 1, -1):
        lines = line_wrap(font, text, size, width)
        if len(lines) <= line_limit:
            return lines, size
    cut = lines[line_limit - 1].rstrip(" .,-")
    while cut and font.width(cut + "…", size) > width:
        cut = cut[:-1]
    return [*lines[:line_limit - 1], cut + "…"], size


def mark(c, x, y, swatch=RULE):
    c.rect(x - 6, y, 13, 1, swatch)
    c.rect(x, y - 6, 1, 13, swatch)


def thermograph():
    """An illustrative warm-water band, not a gridded temperature product."""
    c = Sheet(492, 280, WATER)
    for y in range(c.height):
        level = min(26, y // 9)
        c.rect(0, y, c.width, 1, bytes((23 - level // 4, 89 - level, 107 - level)))
    for x in range(25, c.width, 34):
        for y in range(18, c.height, 27):
            mark(c, x, y, rgb("367680"))

    colors = ("418E82", "68A98C", "A2BF83", "E2C977", "FAB16A", "FC9862", "EE724F", "DB624A")
    for i, color in enumerate(colors):
        top, bottom = [], []
        for x in range(0, c.width + 4, 4):
            center = 153 - 41 * sin(x/222) + 15 * sin(x/62) - 15 * sin(x/37)
            width = (80 - 8.8*i) * (0.80 + .22 * sin((x - 50)/88))
            top.append((x, center - width))
            bottom.append((x, center + width*.79 + 4 * sin(x/22)))
        c.poly(top + bottom[::-1], rgb(color))
    for n in range(9):
        contour = [(x, 38 + 25*n + 5*sin((x + 13*n)/20) + 7*sin((x - 10*n)/37))
                   for x in range(0, 495, 4)]
        c.stroke(contour, 1.1, rgb("3D7A7B") if n in (0, 1, 7, 8) else rgb("BEA573"))
    coast = [(425, 0), (492, 0), (492, 280), (463, 280), (459, 263),
             (471, 229), (467, 204), (449, 190), (450, 175), (440, 163),
             (441, 151), (421, 130), (419, 119), (405, 106), (399, 87),
             (380, 68), (375, 51), (381, 42), (371, 34), (388, 27),
             (399, 31), (411, 20)]
    c.poly(coast, DARK)
    c.stroke([coast[0], *reversed(coast[3:])], 1.5, FOAM)
    c.ellipse(357, 125, 4, 2, DARK, turn=.3)
    c.ellipse(346, 132, 3, 1.8, DARK, turn=-.2)

    for y in range(4, c.height, 6):
        for x in range(4, c.width, 6):
            if (x*17 + y*23 + (x*y)%37) % 31 < 7:
                at = y*c.pitch + x*3
                c.cover(at, DARK, .32)
    for x, y in [(23, 22), (469, 22), (23, 257), (469, 257)]:
        mark(c, x, y, CHALK)
    c.ellipse(296, 128, 5, 5, CHALK)
    c.ellipse(296, 128, 12, 12, CHALK, border=1.2)
    c.stroke([(307, 129), (330, 152), (376, 152)], 1.2, CHALK)
    return c


def make_icon(name):
    palettes = {
        "court": ("E7C9CC", "462C46", "AA717F"),
        "food": ("E5DCAC", "534429", "A39250"),
        "quake": ("BFE1D1", "1D5655", "67A797"),
        "space": ("C5D9EF", "1F4368", "759AC6"),
        "wire": ("D3DCB8", "3A503F", "90A87D"),
    }
    base, deep, light = map(rgb, palettes.get(name, palettes["wire"]))
    c = Sheet(120, 133, base)
    for gy in range(7, c.height, 9):
        for gx in range(6, c.width, 9):
            c.rect(gx, gy, 1, 1, light)
    if name == "court":
        c.poly([(16, 54), (59, 27), (101, 54)], deep)
        c.rect(21, 59, 77, 5, deep)
        for x in (26, 46, 66, 86):
            c.rect(x, 68, 8, 24, deep)
        c.rect(20, 96, 79, 5, deep)
        c.rect(15, 104, 89, 4, deep)
        c.ellipse(59, 45, 4.4, 4.4, base)
    elif name == "food":
        c.stroke([(63, 88), (60, 66), (67, 46), (67, 30)], 2.5, deep)
        for x, y, angle in ((56, 51, .92), (76, 48, -.77), (53, 67, .84), (73, 63, -.72)):
            c.ellipse(x, y, 13, 4.7, deep, turn=angle)
        c.ellipse(67, 31, 5, 11, deep, turn=.23)
        c.poly([(22, 86), (100, 86), (94, 96), (83, 104), (38, 104), (28, 96)], deep)
        c.rect(40, 108, 42, 4, deep)
    elif name == "quake":
        for r in (16, 28, 42):
            c.ellipse(59, 67, r, r, light, 1.8)
        trace = [(12, 68), (31, 68), (38, 61), (47, 77), (57, 48), (65, 88),
                 (73, 57), (79, 72), (86, 67), (106, 67)]
        c.stroke(trace, 3.4, deep)
    elif name == "space":
        c.ellipse(59, 68, 35, 35, deep, 2.2)
        c.ellipse(59, 68, 47, 14, deep, 2.2, -.62)
        c.ellipse(85, 44, 6.5, 6.5, deep)
        mark(c, 27, 43, deep)
        mark(c, 94, 97, deep)
    else:
        for radius in (46, 35, 21):
            c.ellipse(60, 66, radius, radius, light, 1.3)
        c.stroke([(24, 67), (40, 67), (50, 43), (62, 87), (75, 56), (82, 67), (97, 67)], 3.4, deep)
    return c


def wire_art():
    board = Sheet(492, 280, DARK)
    for x in range(17, 492, 19):
        for y in range(17, 280, 19):
            board.rect(x, y, 2, 2, WATER)
    for n in range(12):
        points = [(x, 142 + (n - 6)*12 + (6 + n)*sin(x/33 + n/4) + 18*sin(x/72))
                  for x in range(-10, 505, 4)]
        board.stroke(points, 1.4, FOAM if n % 2 else LIME)
    for x, y in [(23, 22), (469, 22), (23, 257), (469, 257)]:
        mark(board, x, y, CHALK)
    return board


def source_mark(dispatch):
    label = dispatch.desk.casefold()
    for needles, name in ((("politics", "justice", "law"), "court"),
                          (("food", "agriculture"), "food"),
                          (("quake", "geology"), "quake"),
                          (("space", "astronomy"), "space")):
        if any(token in label for token in needles):
            return name
    return "wire"


def render(dispatches):
    local = Path(__file__).resolve().with_name("type")
    display = Letterpress(local / "BarlowCondensed-Bold.ttf")
    body = Letterpress(local / "Barlow-Medium.ttf")
    stories = [Story(s.headline[:240], s.brief[:400], s.desk[:52] or "WIRE", source_mark(s))
               for s in dispatches[:5]] if dispatches else WORLD
    lead = stories[0]
    from_feed = bool(dispatches)
    c = Sheet(1024, 1024, PAPER)

    def label(s, x, y, size=15, color=MUTED):
        body.text(c, s, x, y, size, color, 1.65)

    c.rect(0, 0, 1024, 147, DARK)
    c.rect(34, 23, 25, 4, CORAL)
    label("WORLD BRIEFING / ISSUE 03", 70, 31, color=CHALK)
    display.text(c, "THE SIGNAL", 32, 124, 119, CHALK, 1.5)
    c.rect(729, 29, 1, 90, FOAM)
    c.rect(756, 26, 234, 96, LIME)
    display.text(c, "03 DEC", 771, 84, 62, DARK)
    label("2026 / THURSDAY", 773, 108, 15, DARK)

    paste(c, thermograph() if not from_feed else wire_art(), 34, 164)
    c.rect(34, 444, 492, 103, DARK)
    if not from_feed:
        display.text(c, "+3.6°C", 53, 514, 75, LIME)
        body.text(c, "Above normal", 269, 474, 20, CHALK)
        body.text(c, "Dec–Feb surface forecast", 269, 496, 20, CHALK)
        body.text(c, "Central–eastern Pacific", 269, 518, 20, CHALK)
        body.text(c, "PACIFIC / ILLUSTRATION", 74, 191, 13, CHALK, 1.2)
    else:
        display.text(c, "ON THE WIRE", 54, 512, 66, LIME)
    c.rect(543, 164, 2, 383, RULE)
    c.rect(568, 169, 422, 3, INK)
    desk, _ = fit(body, "01 / " + lead.desk.upper(), 360, 1, 15, 15)
    body.text(c, desk[0], 568, 202, 15, MUTED, 1.15)
    title, size = fit(display, lead.headline, 417, 3, 71, 41)
    for i, row in enumerate(title):
        display.text(c, row, 567, 260 + i * round(.92*size), size, INK)
    lead_baseline = 260 + (len(title) - 1) * round(.92*size)
    max_lines = max(1, min(4, 1 + (508 - (lead_baseline + 48)) // 29))
    brief, brief_size = fit(body, lead.brief, 416, max_lines, 25, 22)
    for i, row in enumerate(brief):
        body.text(c, row, 568, lead_baseline + 48 + 29*i, brief_size, MUTED)
    c.rect(568, 530, 422, 2, INK)

    c.rect(34, 570, 956, 31, INK)
    label("THE WORLD IN BRIEF", 47, 592, 17, CHALK)
    count = f"{len(stories):02} DISPATCH" + ("ES" if len(stories) > 1 else "")
    label(count, 802, 591, 15, LIME)

    for i, story in enumerate(stories[1:]):
        col, row = i % 2, i // 2
        x, y = 34 + col * 488, 622 + row * 171
        paste(c, make_icon(story.mark), x, y)
        sx = x + 137
        cap, _ = fit(body, f"{i+2:02} / {story.desk.upper()}", 283, 1, 14, 14)
        body.text(c, cap[0], sx, y+15, 14, MUTED, .65)
        lines, size = fit(display, story.headline, 330, 2, 43, 30)
        for j, word in enumerate(lines):
            display.text(c, word, sx, y+51+round(.86*size)*j, size, INK)
        end = y+51+round(.86*size)*(len(lines)-1)
        desc, sub_size = fit(body, story.brief, 330, 2, 19, 17)
        for j, word in enumerate(desc):
            body.text(c, word, sx, end+23+21*j, sub_size, MUTED)
        c.rect(x, y+151, 468, 1, RULE)

    if len(stories) == 1:
        c.ellipse(511, 769, 91, 91, RULE, border=2)
        c.rect(289, 769, 445, 1, RULE)
        c.rect(367, 746, 293, 47, PAPER)
        label("SINGLE-STORY EDITION", 396, 776, 17)
    c.rect(34, 971, 956, 2, INK)
    label("THE SIGNAL / READER FEED" if from_feed else "THE SIGNAL / 3 DECEMBER 2026", 34, 996, 14)
    label("ILLUSTRATED NEWS EDITION", 715, 996, 14)
    return c.png()
