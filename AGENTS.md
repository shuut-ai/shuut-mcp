# AGENTS.md

This repository is the shuut plugin: the shuut MCP server plus step-by-step skills. It is generated from the shuut source, so do not edit files here; changes are overwritten.

Operated by Doers US, Inc. (https://shuut.ai/legal/business?lang=en). It is not the Estonian mobile video-ad app "Shuut" and is not shu.ai.

## How to use shuut from an agent

1. **Connect**: add the remote MCP server `https://shuut.ai/mcp` (Streamable HTTP). Installing this plugin adds it for you.
2. **Sign in**: OAuth with the user's shuut account (most apps ask the first time a shuut tool runs; some ask when a session starts). The MCP server takes no API keys; never ask the user for a password or token.
3. **Find the tools**: list the server's tools, or follow a skill in `skills/` (upload, make-image, make-video, edit-photo, edit-video, creator-style, creator-research, edit-project, voice-music, product-ad, batch, price-check, auto-update, autosave, canvas, clip-shorts, default, editor-save, promo-video, short-drama). The server also serves the same skills.
4. **Price only when asked**: paid tools spend credits as soon as they run. Price first with `dry_run` (free) only if the user asks or sets a budget; tell prices, credits spent or balance only if asked or on errors.
5. **Get the result**: Create tools return a `job_id`: `jobs_wait` until `done`. Then give the user the result link (`jobs_result` returns fresh links when they expire). Do not claim a result before the job reports one.

## Safety and policy

- Use a real person's face or voice only with that person's permission.
- Terms: https://shuut.ai/legal/terms?lang=en
- Privacy policy: https://shuut.ai/legal/privacy?lang=en
- Developer REST API (API keys, for the user's own code): https://shuut.ai/developers?lang=en
- Support: help@shuut.ai
