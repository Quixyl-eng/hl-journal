# Growth material (NOT posted)

Numbers in drafts come from running the app/`tests/cli.js` on 2026-12-08 against public address
0x0f1c1ee92fe9d032026741f1c309ce1389d1e88c (random leaderboard pick, perps only): fills 1514, gross 8738.66, fees 1196.75,
funding -6930.09, net 611.81; closed trades 32, winners before fees 24, after fees 21. Live data moves, re-run before posting.
Link placeholder assumes GitHub Pages: https://quixyl-eng.github.io/hl-journal/

## X drafts
1. RU (link, 261): Сделал бесплатный журнал сделок для Hyperliquid. Вставляешь публичный адрес (ключи не нужны) — видишь PnL до комиссий, комиссии, фандинг и чистый результат, по монетам и во времени. Всё считается в браузере, без бэкенда. https://quixyl-eng.github.io/hl-journal/
2. RU (real-run numbers, 256): Прогнал журнал на случайном публичном адресе из лидерборда Hyperliquid (0x0f1c…e88c, срез 08.12.2026): gross +$8 739, комиссии −$1 197, фандинг −$6 930, net +$612. 24 из 32 закрытых сделок в плюсе до комиссий, 21 — после. Фандинг съел больше, чем комиссии.
3. RU (question, 245): Вопрос тем, кто торгует перпы на Hyperliquid: вы знаете свой результат после комиссий и фандинга или смотрите только на PnL в интерфейсе? Я сделал бесплатную проверку по публичному адресу, без ключей и логинов. Нужна ссылка — напишите в ответах.
4. EN (263): Built a free, client-side journal for Hyperliquid: paste a public address (no keys) to see gross PnL, fees, funding and net, per coin, plus how many winning trades fees turned into losers. Runs in your browser, no backend. https://quixyl-eng.github.io/hl-journal/

## Where to share (suggested; verify each venue's self-promo rules first)
1. Hyperliquid Discord, #community-research or #builders (listed in the Hyperliquid Wiki community map). Reply: "Built a free client-side fee/funding journal for Hyperliquid: paste a public address, see gross vs fees vs funding vs net per coin. No keys, no backend, source: github.com/Quixyl-eng/hl-journal. Feedback on edge cases (HIP-3, spot) welcome."
2. HypurrCollective ecosystem map: has a "submit your project" form and DMs @hypurr_co (hypurr.co). Text: "Hyperliquid Fee Journal — free static tool that shows PnL before/after fees and funding from a public address. Link + repo."
3. Hyperliquid Wiki "Tools" page (hyperliquid-co.gitbook.io/wiki/ecosystem/projects/tools): suggest an entry under Trader/Portfolio tools via the page's edit/feedback route. Text: "HL Fee Journal — fee-aware trade journal (public address, read-only, open source)."
4. GitHub awesome-lists: search results include hypr-markets/awesome-hyperliquid and sbs2001/awesome-hyperliquid (both public). Open a PR adding one line: "- [HL Fee Journal](https://quixyl-eng.github.io/hl-journal/) — free client-side trade journal splitting PnL into gross, fees and funding."
5. Reddit r/hyperliquid (listed on the wiki community map; I could not read its rules from the box — check them). Title: "I made a free tool that shows how much of your Hyperliquid PnL is eaten by fees and funding (public address only, open source)". Body: what it shows, privacy line, ask what to add. Disclose you are the author.
6. X: replies under posts where people show Hyperliquid PnL screenshots or complain about fees (search "hyperliquid fees", "hyperliquid funding"). Reply: "If you want to see this split (gross / fees / funding / net) for your own address: <link>. Public address only, nothing is uploaded." One genuine reply per thread, no spam.
7. X Communities: any Hyperliquid community the account can join; post draft 2 (numbers) with the link in a reply.
8. Russian-language: vc.ru / Habr (hub "Криптовалюты") longer article "Сколько комиссии и фандинга съедают мои сделки на Hyperliquid: разбор на публичных данных" with the tool as the practical part; Russian crypto-trading Telegram chats (search "Hyperliquid RU" chats; ask admins before posting a link).
9. Show HN (news.ycombinator.com/submit): "Show HN: Fee-aware trade journal for Hyperliquid (client-side, no backend)". Low expected fit, zero cost.
