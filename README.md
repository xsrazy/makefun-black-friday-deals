# DealScope — Real Black Friday Deals, Checked Today

[![make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/xsrazy/makefun-black-friday-deals/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/xsrazy/makefun-black-friday-deals/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

DealScope is a static Black Friday and Cyber Monday deal finder for
[black-friday-deal-finder-01](https://make.fun/bounty/black-friday-deal-finder-01)
on make.fun.

## What it is

38 real Black Friday deals from 8 stores (Amazon, Walmart, Best Buy, Target,
Nordstrom, Dick's Sporting Goods, Foot Locker, Nike) across 11 categories.
Every deal was found and price-checked by hand on Black Friday, 27 Nov 2026:
each card shows the product, store, sale price, usual price, discount, a link
to the product at the store, when the price was checked, where it was read,
and an honest verdict — **NEW LOW**, **STRONG PRICE**, or **ROUTINE SALE** —
with the one-line evidence behind it.

Search, category, store and discount filters all work client-side, plus
sorting by biggest discount, biggest saving, price, or new lows first. Every
deal has its own detail page. The layout works on desktop and on a phone.

## How it runs

Static files under `app/`, no build step, no network request when it opens:

- `app/index.html` — the page shell
- `app/style.css` — the whole look (no web fonts, no images)
- `app/data.js` — the 38 checked deals
- `app/views.js` — HTML builders (cards, list, detail page)
- `app/main.js` — hash routing, search, filters, sorting

Serve it locally and open it:

```sh
node serve.ts
# app/ is on http://localhost:8080
```

## Handing it in

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/`
to `/output` and writes `/output/dossier.json` with the vendored
`vendor/makefun-frontend.ts` (copied from the kit, unchanged):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots in `screenshots/` are real renders of this site in a browser:
the full deal list, a filtered view, a deal detail page, and the phone layout.

## License

MIT. See [LICENSE](LICENSE).
