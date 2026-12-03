# The Signal — World briefing, 3 December 2026

[![make.fun bounty](https://make.fun/badge/news-image-20261203.svg)](https://make.fun/bounty/news-image-20261203)
[![Current rank](https://make.fun/badge/news-image-20261203/minglei200417-hi/world-news-20261203/rank.svg)](https://make.fun/bounty/news-image-20261203)
[![Reward](https://make.fun/badge/news-image-20261203/minglei200417-hi/world-news-20261203/reward.svg)](https://make.fun/bounty/news-image-20261203)

A daily news poster led by the WMO's December outlook. An original schematic
of the Pacific warm-water band anchors the issue; it is an editorial
illustration, not a temperature map. Four illustrated briefs cover the other
stories. Forecasts and scheduled events are distinguished from observed events.

## Run offline

Use Python 3.13. No packages, system fonts or network access are needed.

```sh
python -P -s main.py
```

The program reads optional requests from /input/news.md and /input/news.json
and writes /output/entry.png. If neither file yields usable stories, it prints
the complete built-in edition as a 1024 × 1024 RGB PNG. No timestamp is written
into the file. For a local run and test:

```sh
python -P -s main.py --input-dir ./input --output-dir ./output
python -P -s test_entry.py
```

The renderer and fonts are loaded from paths relative to the entrypoint, so
the script can also be invoked by absolute path from another directory. The
test runs the entry from outside the repository in the contest's -P -s mode.

For JSON, supply an array or a stories/articles object containing an array.
Each article has a headline or title, and optional summary, desk and url.
Markdown uses second-level (or deeper) headings as headlines and the
following paragraphs as the brief. Matching headlines are merged, preserving
the JSON order and filling its missing fields from Markdown, then adding
unmatched Markdown articles. The image uses the first five stories. Long
passages are shortened to fit. --inspect-inputs prints the normalized feed.

## Reporting notes

- **Global climate:** The [WMO's 3 December release](https://wmo.int/news/media-centre/record-breaking-el-nino-set-continue-until-least-march-2027)
  puts the chance of El Niño persisting through March 2027 near 100%. It
  projects the December–February central and eastern equatorial Pacific
  sea-surface average at 3.6 °C above normal.
- **South Korea:** [SBS, 3 December](https://news.sbs.co.kr/english/article.do?news_id=N1008876033)
  reports that the Supreme Court upheld the former first lady Kim Keon Hee's
  five-year sentence in the gifts-for-favors case.
- **East Africa:** [AP's 3 December report](https://apnews.com/article/b4951d7afe8d666942bc696c9612f9d3)
  covers the [UN's 2 December briefing](https://www.un.org/sg/fr/node/401528):
  famine risk and a $2.8 billion aid funding gap for Sudan, South Sudan and
  Somalia.
- **Australia:** [Nine, 3 December](https://www.nine.com.au/australia-news/qld/earthquake-rocks-north-queensland-20261203-p61jlh.html)
  cites Geoscience Australia's magnitude 5.3 reading for the quake off north
  Queensland, near Mackay, at 12:21 p.m. local time. No tsunami threat was reported.
- **Atlantic:** [NASA JPL's flyby announcement](https://www.jpl.nasa.gov/news/nasas-europa-clipper-zooming-by-earth-on-way-to-jupiters-icy-moon/)
  schedules Europa Clipper's 3 December gravity assist, with closest approach
  west of Africa. The issue reports the schedule, not a confirmation that the
  maneuver succeeded.

## Credits

The chart and icons are drawn in code. The bundled [Barlow typefaces](https://github.com/jpt/barlow),
by the Barlow Project Authors, are distributed unmodified under the
[SIL Open Font License 1.1](type/OFL.txt). The rest of the repository is
covered by [LICENSE](LICENSE).
