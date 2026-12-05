# Golden Flame Studio · 金色火焰工作室

Independent public site for **Elumina** — spiritual healing, feng shui, and workshops.

## Preview locally

```bash
cd golden-flame-studio
python3 -m http.server 8765 --bind 127.0.0.1
```

Open http://127.0.0.1:8765/

> Static pages need a local server so `fetch()` can load `config/*.json`.

## Config (no admin UI in v1)

| File | Purpose |
|------|---------|
| `config/services.json` | Catalog, bilingual copy, **placeholder prices** (TWD) |
| `config/schedule.json` | Bookable slots (#1–7) and course cohorts (#9–11) |

Demo checkout stores “paid” bookings in the browser `localStorage` only — not a real PSP.

## Pages

- `index.html` — home (about + services; ZH/EN)
- `services.html` — full catalog (ZH/EN)
- `booking.html` — guest booking + placeholder full payment (ZH/EN)
- `articles/` — Chinese articles (v1)
