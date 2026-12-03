# Meridian — 3 December 2026

[![make.fun bounty](https://make.fun/badge/news-image-20261203.svg)](https://make.fun/bounty/news-image-20261203)
[![Current rank](https://make.fun/badge/news-image-20261203/minglei200417-hi/world-news-20261203/rank.svg)](https://make.fun/bounty/news-image-20261203)
[![Reward](https://make.fun/badge/news-image-20261203/minglei200417-hi/world-news-20261203/reward.svg)](https://make.fun/bounty/news-image-20261203)

A one-page international news edition drawn offline. The front page uses an
original stroke-lettering system and diagrammatic illustrations, not stock
images or photographs. The layout and PNG encoder use no third-party assets,
packages, system fonts, internet access, timestamps, or random seeds.

![Meridian world news front page for December 3, 2026](edition.png)

## Run

Use Node.js 22:

```sh
node main.ts
```

The default inputs are `/input/news.md` and `/input/news.json`, and the only
output is `/output/entry.png` (896 × 1024, RGB PNG). For local testing:
`node main.ts --input-dir ./input --output-dir ./output`. Run `node test.js`
to check the CLI, decode the result, assert the limits, and compare successive
outputs byte for byte.

The JSON accepts a story array or an object containing a `stories` array.
Each entry can include `title`, `summary`, `section`, `place` and `source`.
Markdown accepts headings or list items for headlines; paragraphs provide
context. JSON drives order; Markdown fills missing fields on matching headlines
and adds its other stories. The edition shows up to seven dispatches. Long input
is shortened with an ellipsis. The lettering supports English and normalizes
Latin diacritics. The built-in edition is used only when neither feed provides
any usable stories.

## Fallback reporting

- **Seoul:** [SBS News, 3 Dec](https://news.sbs.co.kr/english/article.do?news_id=N1008876033)
  reports the Supreme Court upheld the five-year term in Kim Keon Hee's gifts-for-favors case.
- **Queensland:** [Nine, 3 Dec](https://www.nine.com.au/australia-news/qld/earthquake-rocks-north-queensland-20261203-p61jlh.html)
  reports Geoscience Australia's magnitude 5.3 reading for the offshore quake near Mackay.
- **New York:** [UN DESA](https://desapublications.un.org/un-desa-voice/more-from-undesa/december-2026/celebrating-20-years-convention-rights-persons)
  gives the 3 Dec observance program marking 20 years of the disability rights convention.
- **Atlantic:** [NASA JPL](https://www.jpl.nasa.gov/news/nasas-europa-clipper-zooming-by-earth-on-way-to-jupiters-icy-moon/)
  gives the 3 Dec gravity-assist plan for Europa Clipper, with closest approach west of Africa.
- **Antalya:** [EHF](https://ehfel.eurohandball.com/women/2026-27/news/en/womens-ehf-euro-2026-set-for-exciting-throw-off-in-oradea-and-antalya/)
  gives the 3 Dec Women's EHF EURO opening schedule, with co-host Türkiye facing first-time participant Greece.
