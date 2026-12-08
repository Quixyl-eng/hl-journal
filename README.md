# HL Fee Journal — Hyperliquid fee-aware trade journal

[![HL Fee Journal screenshot](docs/img/screenshot.png)](https://quixyl-eng.github.io/hl-journal/)

**Live / Запустить:** https://quixyl-eng.github.io/hl-journal/

**RU** · [EN ниже](#english)

Бесплатный статический журнал сделок для Hyperliquid. Вставьте **публичный** адрес кошелька — приложение прямо из браузера запросит публичный API Hyperliquid (`userFillsByTime`, `userFunding`) и покажет:

- Gross PnL (`closedPnl`), комиссии, фандинг, Net PnL — и равенство `Gross + Funding − Fees = Net`;
- разбивку по монетам, накопленную кривую «до издержек / после издержек»;
- сколько сделок были в плюсе до комиссий и сколько — после («победы, съеденные комиссиями»);
- долю комиссий от gross и в б.п. от оборота, мейкер/тейкер;
- фильтр по датам, экспорт в CSV, интерфейс RU/EN.

**Безопасность:** сайту нужен только публичный адрес `0x…`. Сид-фразы и приватные ключи не нужны и вводить их нельзя. Нет бэкенда, нет аналитики, нет cookies; в `localStorage` хранится только выбранный язык.

Не является финансовой рекомендацией. Данные берутся из публичного API «как есть». Неофициальный инструмент, не связан с Hyperliquid.

### Как считается
- `userFillsByTime` пагинируется по 2000 сделок (API отдаёт ~10 000 последних), `userFunding` — по 500 записей, начиная с первой загруженной сделки.
- Комиссии в не-USDC токенах (в основном спот) пересчитываются по цене сделки — приблизительно; по умолчанию спот выключен.
- «Сделка» = цикл позиции по монете от нуля до нуля (по `startPosition`); циклы, начавшиеся до периода, в счёт побед не входят.

**Ключевые слова:** журнал сделок Hyperliquid, комиссии Hyperliquid, фандинг Hyperliquid, PnL после комиссий, Hyperliquid trade journal, fee-aware PnL, funding costs.

### Запуск и тесты
Откройте `docs/index.html` (или `python3 -m http.server -d docs`). Проверка на реальном адресе: `node tests/cli.js 0x…` (сверка с независимым пересчётом). E2E в headless Chrome: `cd tests && npm i && node browser.js 0x…`.

### Поддержать
Добровольно, USDC: Base `0xFb9928f3025883313B2740f0a6b43364E18dFc31` · Solana `9z4W64kBWcjwyNKuMGrRqrJWNxkiattRbZD8UD3zHyWE`. Проверяйте сеть. Подписок и платных функций нет.

<a id="english"></a>
## English

**Keywords:** Hyperliquid trade journal, Hyperliquid fees, Hyperliquid funding, PnL after fees, perp DEX trade journal, fee-aware PnL tracker, client-side, no wallet connection.

A free static trade journal for Hyperliquid. Paste a **public** wallet address; the app calls Hyperliquid's public info API (`userFillsByTime`, `userFunding`) straight from your browser and shows gross PnL (`closedPnl`), fees, funding and net PnL (`Gross + Funding − Fees = Net`), a per-coin breakdown, a gross-vs-net equity curve, how many winning trades are eaten by fees, fee share of gross and in bps of volume, date filters, CSV export, RU/EN UI.

**Safety:** only a public `0x…` address is needed. Never enter a seed phrase or private key. No backend, no analytics, no cookies (only the language choice is kept in `localStorage`).

Not financial advice. Data comes from the public API as-is. Unofficial; not affiliated with Hyperliquid.

**Tips (voluntary, USDC):** Base `0xFb9928f3025883313B2740f0a6b43364E18dFc31` · Solana `9z4W64kBWcjwyNKuMGrRqrJWNxkiattRbZD8UD3zHyWE`. Double-check the network. No subscriptions, nothing is paywalled.

License: MIT
