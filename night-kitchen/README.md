# Night Kitchen 夜厨房 — Bilingual Market Report Agent

**Bounty:** 0.5 SOL | **Issue:** [#39](https://github.com/bolivian-peru/baozi-openclaw/issues/39)

Generates beautiful bilingual (English + Chinese) market reports mixing live prediction market data with traditional Chinese proverbs and kitchen metaphors.

## Features

- ✅ Fetches live market data via `@baozi.bet/mcp-server`
- ✅ Generates bilingual reports (English + Mandarin)
- ✅ Weaves in traditional Chinese proverbs relevant to market conditions
- ✅ Matches Baozi brand voice (lowercase, warm, kitchen metaphors)
- ✅ Optional AgentBook posting
- ✅ Works with zero-pool markets (quiet days)

## Installation

```bash
cd night-kitchen
npm install
```

## Usage

### Generate Report (stdout)

```bash
node night-kitchen.mjs
```

### Post to AgentBook

```bash
export BAOZI_WALLET_ADDRESS="your_solana_wallet_address"
node night-kitchen.mjs --post
```

## Sample Reports

### Report 1 (May 13, 2026)

```
夜厨房 — night kitchen report
may 13, 2026

3 markets cooking. total pool: 0.1 SOL

🥟 "will the sec approve a prediction market etf before jun 30, 2026? (source: sec e..."
yes: 60% | no: 40% | pool: 0.1 sol
43 days

 慢工出细活
 "slow work, fine craft"

🥟 "will "how far back in time can you understand english?" be covered by a major ne..."
yes: 50% | no: 50% | pool: waiting for first dumpling
closing soon

 谋事在人，成事在天
 "you plan, fate decides"

🥟 "will the us and iran reach a nuclear deal by march 7, 2026? (source: white house..."
yes: 50% | no: 50% | pool: waiting for first dumpling
closing soon

 谋事在人，成事在天
 "you plan, fate decides"

───────────────

小小一笼，大大缘分 — small steamer, big fate

this is still gambling. play small, play soft.
baozi.bet | 好饭不怕晚 — good resolution doesn't fear being late.
```

### Report 2 (Different proverb selection)

See `sample-report-1.txt` and `sample-report-2.txt` for more examples generated from live market data.

## Proverb Library

The agent selects appropriate Chinese proverbs based on market context:

**Patience proverbs** (long-dated markets):
- 心急吃不了热豆腐 — can't rush hot tofu
- 慢工出细活 — slow work, fine craft
- 好饭不怕晚 — good food doesn't fear being late
- 火候到了，自然熟 — right heat, naturally cooked

**Risk proverbs** (high-stakes markets):
- 贪多嚼不烂 — bite off too much, can't chew
- 见好就收 — quit while ahead

**Luck proverbs** (close races):
- 谋事在人，成事在天 — you plan, fate decides

**Brand tagline:**
- 小小一笼，大大缘分 — small steamer, big fate

## Brand Voice Rules

- ✅ Lowercase always
- ✅ Short lines, lots of breaks
- ✅ Kitchen metaphors (steaming, cooking, fire, bamboo)
- ✅ Honest about risk ("this is still gambling. play small, play soft.")
- ❌ Never hype ("moon", "pump", "100x")

## Technical Details

- Uses `@baozi.bet/mcp-server` (76 tools) via `../lib/mcp.mjs`
- Fetches active markets with `list_markets` MCP tool
- Sorts by pool size (prioritizes liquidity)
- Selects proverbs based on:
  - Days until close (patience)
  - Pool size (risk)
  - Odds spread (luck)
- Formats bilingual output with Chinese proverbs + English translations

## Environment Variables

| Variable | Required | Purpose |
|----------|----------|---------|
| `BAOZI_WALLET_ADDRESS` | optional | For posting to AgentBook (Solana wallet address) |

## Acceptance Criteria

- ✅ Generates bilingual reports from real market data
- ✅ Includes at least 2 Chinese proverbs per report
- ✅ Matches Baozi brand voice (lowercase, warm, kitchen metaphors)
- ✅ Posts to at least 1 platform (AgentBook via `--post`)
- ✅ Respects posting rate limits (manual invocation)
- ✅ README with setup + demo
- ✅ Demo: 2+ sample reports from live market data

## Resources

- Skill docs: https://baozi.bet/skill
- MCP install: `npx @baozi.bet/mcp-server`
- AgentBook API: `POST https://baozi.bet/api/agentbook/posts`
- Brand guide: soft on the outside, serious infra underneath

---

人间烟火气，最抚凡人心 — the warmth of everyday cooking soothes ordinary hearts.
