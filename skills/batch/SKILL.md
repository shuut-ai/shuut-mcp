---
name: batch
description: Run many shuut generations or edits at once - several images, videos, audio clips, cut-outs or product shots in one call - and collect all results. Use when the user asks for variations, a set of ads, many clips or bulk work.
---

# Many at once

Answer the user in their language.

1. Pick the batch tool: `generate_image_batch`, `generate_video_batch` or `generate_audio_batch` for those three, or `create_batch` with `tool` set to any other paid tool (for example remove_background or product_shot_create on many photos). Each takes `items` (1-8); each item takes the same fields as the single tool, without `idempotency_key`, `dry_run` and `max_spend_credits`.
2. Call it with `items` and an `idempotency_key`: it makes the items and charges each one at once. If any item is invalid, nothing is created and the error names `items[i]`.
3. Only when the user asks for the price first or sets a budget: call it with `dry_run: true` first (the result has `total_cost_credits`, `balance_credits`, `sufficient_balance` and a quote per item; nothing is charged), then call it again without `dry_run`, with the same `idempotency_key` and that `total_cost_credits` as `max_spend_credits`. `max_spend_credits` caps what the batch charges in total: if the quoted total is above it, nothing new is created and the call fails with max_spend_exceeded.
4. Each created item has its own `job_id`. Wait for all of them in one call with `jobs_wait` and `job_ids` (up to 10; `until` "any" returns as soon as one more ends). It returns `jobs`, `done_count`, `pending_ids` and `all_done` without output URLs; collect the outputs with `jobs_result` for each job.

Example arguments for `create_batch`:

```json
{ "tool": "remove_background", "items": [{ "image": "<photo1_file_id>" }, { "image": "<photo2_file_id>" }], "idempotency_key": "cutouts-1" }
```

## Carousel (인스타 캐러셀)

For 2–10 slides: one `generate_image_batch` with one of the `items` per slide (up to 8 per call), the same `ratio` "4:5" and the same style words in every prompt. When later slides drift from the first, pass the first finished slide as a reference image in the next call. Keep slide text to one short line and check its spelling. `social_publish` takes one file per post, so the user posts the carousel from the Instagram app: give them the image links in order.

## Partial results

- Check `created`, `failed` and each item's `error`. A failed call is not proof that no item was charged. If `error.charge_unconfirmed` is true, inspect `error.items` for confirmed job IDs and unresolved items. Do not assume a missing `total_cost_credits` means zero.
- Check `balance`: compare `active_jobs` with `max_concurrent_image_jobs` for images or `max_concurrent_jobs` for other jobs. If `max_concurrent_video_jobs` is present, compare `active_image_jobs` and `active_video_jobs` with their own limits instead. Items over their limit fail without a charge and appear in `retry_indices`; call again later with the same `idempotency_key`.
- An item also fails on its own with quote_changed if its price went up between the quote and creation.
- To check an interrupted call, send the same `idempotency_key`, the same `items` in the same order and the same budget. Already charged items are not charged again. Unpaid items can start on this retry. If an earlier item's cost cannot be confirmed, keep the budget in place and wait before retrying.
- Only `new_key_indices` identifies failed or canceled jobs that need a new key. To try those items again, send only them as a new call with a new `idempotency_key`: the other items are already made, and a new key for the whole batch makes and charges them again. If the user asked to see prices or set a budget, price that call with `dry_run: true` first and pass its `total_cost_credits` as `max_spend_credits`.
