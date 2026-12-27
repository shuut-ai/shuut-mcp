---
name: product-ad
description: Turn a product photo or product page into ad creative with shuut - clean cut-outs, styled product shots, finished ad images with headline and CTA, ad copy, claim screening, translation, an animated product video, and finished UGC-style ad videos from product page links. Use when the user wants ads, product shots, marketing images or ad videos for a product (상품 광고 영상·UGC 광고).
---

# Product photo to ad

Answer the user in their language.

1. Get a `file_id` for the product photo (see the upload skill) or pick one from `products_list`. `brand_kits_list` returns the user's saved colors, tone and logo `file_id`.
   - To save the product for later, call `product_save`; product tools then take its id as `product_id`.
   - For a brand kit, `brand_kit_extract` drafts the fields from the brand's public site (nothing is saved — review with the user), then `brand_kit_save`; `ad_create` takes its id as `brand_kit_id`.
2. Make the visual:
   - `remove_background` for a clean cut-out.
   - `product_shot_create` for a styled scene that keeps the product unchanged.
   - `ad_create` for a finished ad image with headline, short copy and CTA rendered in it (optionally with a `logo`). `plan_write` with kind ad_concepts drafts headline, copy, CTA and layout per angle for free.
3. Optional: `copy_write` drafts hooks and body copy (Korean unless you pass `language`); `claims_check` screens copy for risky claims under Korean advertising rules (reference only, not legal advice); `translate_text` localizes it.
4. To animate the result, pass the output `file_id` as `first_frame` to `generate_video` (see the make-video skill).
5. Finished UGC-style ad videos from product page links (several products and videos per call): `marketing_studio` with `action` "plan" and `items`, each with `product` set to a product page link or a `product_id` (optional `refs`, UGC video ids such as the ones `ugc_similar` finds for that product), drafts scripts, the price and the minutes for free; each result item has its `product_id`, and each video its `format` and `script_key` (with one product, also the script `lines`). To change lines: `marketing_studio` with `action` "edit", the `product_id`, the video's `format` and `script_key`, and `edits` (each line's `id` and new `text`). `marketing_studio` with `action` "make", `items` each with `product` set to the plan's `product_id` (make takes no links) and the rest exactly as in the plan's `next_args`, and an `idempotency_key` makes the videos (paid). `formats` there names the scripts the user saw: after an edit, call the plan again for new `next_args`; if a script changed since, nothing is charged and it asks for a new plan. `marketing_status` (without it, `marketing_studio` with `action` "status") with the `batch_id` until done gives each video's link and its editor project.
6. Every paid step charges when called; wait for it with `jobs_wait`. Price a step first with `dry_run: true` only when the user asks for the price or sets a budget (see the price-check skill).

Example arguments for `ad_create`:

```json
{ "product": "<product_file_id>", "headline": "Light every day", "body": "Absorbs fast with no sticky feel.", "cta": "Shop now", "ratio": "1:1", "idempotency_key": "ad-1" }
```

## Keep it honest

- Use only claims the user gave you or that are on the product page; run `claims_check` before using health, effect or "best" claims.
