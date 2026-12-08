#!/bin/sh
# Publish to GitHub Pages as Quixyl-eng/hl-journal. Requires `gh auth login` (device flow) done by the account owner.
set -e
cd "$(dirname "$0")"
gh auth status -h github.com >/dev/null
gh repo view Quixyl-eng/hl-journal >/dev/null 2>&1 || gh repo create Quixyl-eng/hl-journal --public --description "Hyperliquid fee-aware trade journal: gross vs fees vs funding, in your browser. RU/EN" --source . --remote origin
git remote get-url origin >/dev/null 2>&1 || git remote add origin https://github.com/Quixyl-eng/hl-journal.git
git push -u origin main
gh api -X POST repos/Quixyl-eng/hl-journal/pages -f "source[branch]=main" -f "source[path]=/docs" >/dev/null 2>&1 || gh api -X PUT repos/Quixyl-eng/hl-journal/pages -f "source[branch]=main" -f "source[path]=/docs" >/dev/null 2>&1 || true
gh repo edit Quixyl-eng/hl-journal --add-topic hyperliquid --add-topic trading-journal --add-topic crypto --homepage https://quixyl-eng.github.io/hl-journal/ >/dev/null 2>&1 || true
echo "Pages URL: https://quixyl-eng.github.io/hl-journal/ (first build takes ~1-2 min)"
