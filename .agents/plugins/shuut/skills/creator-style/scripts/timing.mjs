#!/usr/bin/env node
// Node 18+. Read two named local files, write one JSON line. No media access, ASR or upload.
import { closeSync, constants, existsSync, fstatSync, lstatSync, openSync, readSync, realpathSync } from 'node:fs';
import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const usage = 'node timing.mjs <speech.txt|speech.srt|speech.vtt|speech.json> --plan <plan.json> --seconds <source duration> [--offset <signed seconds>] [--require-words] [--media <slot>=<seconds>[,<slot>=<seconds>…]]';
const EPS = 1e-8;
const frame = (seconds, fps) => Math.round(seconds * fps + 1e-6);
const compact = (s) => s.replace(/\s+/gu, '');
const clean = (s) => typeof s === 'string' ? s.replace(/\r\n?/g, '\n').replace(/\t/g, ' ').trim() : '';
const validText = (s) => s && !/[\u0000-\u0009\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(s);
const validRange = (a, b) => Number.isFinite(a) && a >= 0 && Number.isFinite(b) && b > a;

function readLocal(file) {
  if (/^(?:[a-z][\w+.-]*:|[/\\]{2})/i.test(file) && !(process.platform === 'win32' && /^[a-z]:[/\\]/i.test(file))) {
    throw new Error('Use a named local file, not a URL or network path.');
  }
  const expected = lstatSync(file, { bigint: true });
  if (!expected.isFile() || expected.size > 16n * 1024n * 1024n) throw new Error('Use a regular, unlinked file up to 16 MiB.');
  const fd = openSync(file, constants.O_RDONLY | constants.O_NONBLOCK | (constants.O_NOFOLLOW ?? 0));
  try {
    const unchanged = () => {
      const current = fstatSync(fd, { bigint: true });
      return current.dev === expected.dev && current.ino === expected.ino && current.size === expected.size &&
        current.ctimeNs === expected.ctimeNs && current.mtimeNs === expected.mtimeNs;
    };
    const changed = 'The local file changed. Wait until it is finished.';
    if (!unchanged()) throw new Error(changed);
    const data = Buffer.allocUnsafe(Number(expected.size));
    for (let offset = 0; offset < data.length;) {
      const n = readSync(fd, data, offset, data.length - offset, offset);
      if (!n) throw new Error(changed);
      offset += n;
    }
    if (!unchanged()) throw new Error(changed);
    return new TextDecoder('utf-8', { fatal: true }).decode(data);
  } finally {
    closeSync(fd);
  }
}

function subtitleTime(s) {
  const m = /^(?:(\d+):)?([0-5]\d):([0-5]\d)[.,](\d{3})$/.exec(s);
  return m ? Number(m[1] ?? 0) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4]) / 1000 : NaN;
}

// Styling and inline VTT start markers are not independent word intervals.
function subtitles(input, vtt) {
  const blocks = input.trim().split(/\n(?:[ \t]*\n)+/);
  if (vtt && /^WEBVTT(?:\s|$)/.test(blocks[0])) {
    if (/X-TIMESTAMP-MAP|-->/i.test(blocks[0])) throw new Error('Resolve the WebVTT time base and separate the header before mapping.');
    blocks.shift();
  }
  const cues = [];
  for (const block of blocks) {
    if (vtt && /^(?:NOTE|STYLE|REGION)(?:\s|$)/.test(block) && !block.includes('-->')) continue;
    const lines = block.split('\n');
    const i = lines[0].includes('-->') ? 0 : 1;
    const times = /^(\S+)\s+-->\s+(\S+)(?:\s+.*)?$/.exec(lines[i]?.trim());
    const text = lines.slice(i + 1).join('\n')
      .replace(/<\/?(?:[biu]|c(?:\.[^\s<>]+)*|(?:v|lang|font)(?:\s+[^<>]*)?)>/gi, '')
      .replace(/<(?:\d+:)?\d\d:\d\d\.\d{3}>/g, '')
      .replace(/&(amp|lt|gt|nbsp|quot|apos);/g, (_, key) => ({ amp: '&', lt: '<', gt: '>', nbsp: '\u00a0', quot: '"', apos: "'" })[key]);
    if (!times || text.includes('-->')) throw new Error(`Check the timing and blank separators around cue ${cues.length + 1}.`);
    cues.push({ start: subtitleTime(times[1]), end: subtitleTime(times[2]), text });
  }
  return cues;
}

const wordText = (w) => clean(w?.word ?? w?.text);

// Flat aligner output has no display lines. Only split on real word boundaries.
function phrases(words) {
  const rows = [];
  let row;
  for (const w of words) {
    const prev = row?.words.at(-1);
    if (!prev || row.words.length === 120 || w?.start - prev?.end >= 0.5 || w?.end - row.start > 2.6 || /[.!?。？！…]$/u.test(wordText(prev))) {
      row = { start: w?.start, words: [] };
      rows.push(row);
    }
    row.words.push(w);
    row.end = w?.end;
  }
  return rows;
}

// Attach a separate, ordered word track only when every interval has exactly one owner.
// Never split a word across speakers, or guess when two time bases disagree.
function withFlatWords(segments, words) {
  if (!words.length) return segments;
  if (!segments.length) return phrases(words);
  const mismatch = () => new Error('Check overlapping or unassigned words and put verified words inside each segment.');
  let previous = -Infinity, i = 0;
  for (const s of segments) {
    if (!validRange(s?.start, s?.end) || s.start < previous) throw mismatch();
    previous = s.end;
    const begin = i;
    while (i < words.length && words[i]?.start < s.end) {
      const w = words[i++];
      if (!validRange(w?.start, w?.end) || w.start < s.start || w.end > s.end) throw mismatch();
    }
    if (i > begin) {
      if (s.words !== undefined && !Array.isArray(s.words)) throw mismatch();
      if (s.words?.length) {
        if (s.words.length !== i - begin || s.words.some((w, j) => {
          const other = words[begin + j];
          return w?.start !== other.start || w?.end !== other.end || wordText(w) !== wordText(other);
        })) throw mismatch();
      } else s.words = words.slice(begin, i);
    }
  }
  if (i !== words.length) throw mismatch();
  return segments;
}

function speechRows(input, ext) {
  if (ext === '.txt') return [{ text: input }];
  if (ext === '.srt' || ext === '.vtt') return subtitles(input, ext === '.vtt');
  if (ext !== '.json') throw new Error(usage);
  const data = JSON.parse(input);
  if (Array.isArray(data)) return data.some((v) => v?.word !== undefined) ? phrases(data) : data;
  if (Array.isArray(data?.segments)) return Array.isArray(data.words) ? withFlatWords(data.segments, data.words) : data.segments;
  if (Array.isArray(data?.transcription)) {
    // whisper.cpp JSON offsets are milliseconds. BPE token records are not aligned words.
    return data.transcription.map((v) => ({ text: v?.text,
      start: Number.isFinite(v?.offsets?.from) ? v.offsets.from / 1000 : NaN,
      end: Number.isFinite(v?.offsets?.to) ? v.offsets.to / 1000 : NaN }));
  }
  if (Array.isArray(data?.tiers?.words?.entries)) {
    const words = data.tiers.words.entries.filter((entry) => entry?.[2] !== '').map((entry) => ({
      start: entry?.[0], end: entry?.[1], word: entry?.[2],
    }));
    return phrases(words);
  }
  if (Array.isArray(data?.words) && data.text === undefined) return phrases(data.words);
  if (typeof data?.text === 'string') return [data];
  throw new Error('Use segments, words, whisper.cpp transcription or a single aligned words tier.');
}

function joinWords(words) {
  return words.map(({ text }, i) => {
    if (!i || /^[\p{P}]/u.test(text)) return text;
    const cjk = /[\p{Script=Han}\p{Script=Katakana}\p{Script=Hiragana}]/u;
    return cjk.test(words[i - 1].text.at(-1)) && cjk.test(text[0]) ? text : ` ${text}`;
  }).join('');
}

function normalize(row, segment, offset) {
  const words = Array.isArray(row?.words) ? row.words.map((w) => ({ text: wordText(w), start: w?.start, end: w?.end })) : [];
  const text = row?.text === undefined ? joinWords(words) : clean(row.text);
  const start = row?.start === undefined ? words[0]?.start : row.start;
  const end = row?.end === undefined ? words.at(-1)?.end : row.end;
  if (!validRange(start, end)) return { segment, text, reason: 'missingOrInvalidTime' };
  const cue = { segment, text, start: start + offset, end: end + offset };
  if (!validText(text) || text.length > 1500 || /(?<!\*)\*[^*\n]+\*(?!\*)|\*\*[^*\n]+\*\*|<\/?[a-z][^<>]*>/i.test(text)) {
    return { ...cue, reason: 'checkTextOrMarkup' };
  }
  if (row?.words !== undefined && !Array.isArray(row.words)) return { ...cue, reason: 'invalidWords' };
  if (!words.length) return cue;
  if (words.length > 120 || compact(words.map((w) => w.text).join('')) !== compact(text)) return { ...cue, reason: 'checkWordTextOrCount' };
  let cursor = 0;
  for (const [i, word] of words.entries()) {
    if (!validText(word.text) || word.text.length > 180 || !validRange(word.start, word.end) || word.start < start || word.end > end || (i && word.start < words[i - 1].end)) {
      return { ...cue, reason: 'invalidWordTimeOrText', word: i + 1 };
    }
    // Save character spans so a partial selection keeps original line breaks, Korean spacing and punctuation.
    while (/\s/u.test(text[cursor])) cursor++;
    word.left = cursor;
    for (let n = compact(word.text).length; n; cursor++) if (!/\s/u.test(text[cursor])) n--;
    word.right = cursor;
  }
  for (const w of words) { w.start += offset; w.end += offset; }
  return { ...cue, words };
}

function timeline(plan, seconds, media = {}) {
  const { fps, cuts } = plan;
  if (![24, 25, 30, 50, 60].includes(fps) || !Array.isArray(cuts) || !cuts.length || cuts.length > 600 || !(seconds > 0 && Number.isFinite(seconds))) {
    throw new Error('Supply plan.fps (24, 25, 30, 50 or 60), 1–600 cuts and a measured source duration in seconds.');
  }
  const ids = new Set();
  for (const item of [...cuts, ...(plan.cues ?? []), ...(plan.captions ?? [])]) {
    const id = item?.id;
    if (typeof id !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9_-]{0,19}$/.test(id) || id.includes('__') || id === 'BGM' || Object.hasOwn(Object.prototype, id) || ids.has(id)) {
      throw new Error('Give every cut, cue and caption a unique, valid editor id.');
    }
    ids.add(id);
  }
  let frames = 0;
  const runs = [];
  const spans = cuts.map((cut, i) => {
    const { id, from, to, hold, media: slot = 'src', speed = 1, muted = false } = cut;
    // A cut on another media slot plays that video: its own length caps the range, and the source speech does not run under it.
    const length = slot === 'src' ? seconds : Object.hasOwn(media, slot) ? media[slot] : undefined;
    if (!(length > 0 && Number.isFinite(length))) throw new Error(`Give the measured length of media.${slot} (--media ${slot}=<seconds>) for cut ${i + 1}.`);
    // Lengths are measured to the millisecond: half of one still lies inside the clip (compileShots MEASURED).
    const end = length + 0.0005;
    const other = slot === 'src' ? {} : { media: slot };
    if (hold !== undefined) {
      // One frame held for `hold` seconds (spec freeze): no speed, no sound. Same rules as readCreatorPlan (shared/creatorStyle.ts): hold a number,
      // from at most 14,400 s, muted left out or true.
      const first = frame(from, fps), held = frame(hold, fps);
      if (typeof hold !== 'number' || !validRange(from, from + hold) || from > 14400 || to !== undefined || speed !== 1 || (cut.muted !== undefined && cut.muted !== true)
        || first >= Math.floor(end * fps + 1e-6) || held < 1 || frames + held > 14400 * fps) {
        throw new Error(`Cut ${i + 1}: hold one frame inside the clip for at least one frame (hold in seconds), without to or speed; a held frame is muted.`);
      }
      const at = frames / fps;
      frames += held;
      return { id, ...other, sourceIn: first / fps, sourceOut: first / fps, playedTo: first / fps, at, to: frames / fps, speed: 1, muted: true, hold: true };
    }
    if (!validRange(from, to) || to > Math.min(end + 1e-6, 14400) || !Number.isFinite(speed) || speed < 0.01 || speed > 5 || typeof muted !== 'boolean') {
      throw new Error(`Check source seconds, speed (0.01–5) and muted on cut ${i + 1}.`);
    }
    // Mirror compileShots + Clock + framesAtSpeed, including the final partial frame and speed cap at EOF.
    const first = frame(from, fps), last = Math.min(frame(to, fps), Math.floor(end * fps + 1e-6));
    const sourceIn = first / fps;
    const count = speed === 1 ? last - first : Math.min(Math.round((last - first) / speed), Math.floor(((end - sourceIn) / speed) * fps + 1e-6));
    if (count < 1 || frames + count > 14400 * fps) throw new Error(`Cut ${i + 1} collapses on the frame grid or exceeds four hours of edit time.`);
    const at = frames / fps;
    frames += count;
    const span = { id, ...other, sourceIn, sourceOut: last / fps, playedTo: Math.min(length, sourceIn + count * speed / fps), at, to: frames / fps, speed, muted };
    if (!muted && slot === 'src') {
      // Rounding a retimed cut to whole frames can play past the chosen end (5 frames at 2× play 6) or stop short.
      // Speech counts only where it is both chosen (`to` as written or on the grid) and actually played.
      const part = { ...span, until: Math.min(span.playedTo, Math.max(to, span.sourceOut)) };
      const previous = runs.at(-1)?.at(-1);
      // A word continues into the next cut only from the frame the previous cut was chosen to end on, with none skipped.
      if (previous?.to === at && Math.abs(previous.sourceOut - sourceIn) < EPS && previous.playedTo > previous.sourceOut - EPS) runs.at(-1).push(part);
      else runs.push([part]);
    }
    return span;
  });
  return { ids, spans, runs };
}

function firstAfter(rows, t, key) {
  let lo = 0, hi = rows.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (rows[mid][key] <= t) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/** media: slot → measured seconds of each other video a cut plays (plan.cuts[].media); the source is `seconds`. */
export function mapTiming(input, ext, plan, seconds, offset = 0, requireWords = false, media = {}) {
  const { ids, spans, runs } = timeline(plan, seconds, media);
  if (!Number.isFinite(offset)) throw new Error('Use a measured offset in seconds.');
  const { fps } = plan;
  const captions = [], unresolved = [], gaps = [], rows = [];
  const problem = (issue) => {
    if (unresolved.length >= 1000) throw new Error('Too many unresolved intervals. Check the time base and work in smaller sections.');
    unresolved.push(issue);
  };
  for (const [i, raw] of speechRows(input.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n'), ext).entries()) {
    const row = normalize(raw, i + 1, offset);
    if (row.start === undefined) problem(row);
    else if (row.start < -EPS || row.end > seconds + EPS) problem({ segment: row.segment, reason: 'outsideSource', sourceStart: row.start, sourceEnd: row.end });
    else rows.push(row);
  }
  rows.sort((a, b) => a.start - b.start);
  // Prefix maxima keep nested cues discoverable when seeking backwards to a repeated take.
  let through = -Infinity;
  for (const row of rows) row.through = through = Math.max(through, row.end);
  let serial = 0;
  for (const run of runs) {
    const first = run[0], last = run.at(-1);
    const lo = first.sourceIn, hi = last.until;
    const piece = (t) => run[Math.min(run.length - 1, firstAfter(run, t, 'sourceOut'))];
    const edit = (t) => {
      const part = piece(t);
      return Math.max(first.at, Math.min(last.to, part.at + (t - part.sourceIn) / part.speed));
    };
    const bounds = (a, b) => ({ cut: piece(Math.max(lo, a)).id, sourceStart: a, sourceEnd: b, at: edit(a), to: edit(b) });
    let cursor = first.at;
    for (let k = firstAfter(rows, lo + EPS, 'through'); k < rows.length && rows[k].start < hi - EPS; k++) {
      const { segment, start, end, text, words, reason, word } = rows[k];
      if (end <= lo + EPS) continue;
      const extent = bounds(start, end);
      const issue = (reason, extra) => problem({ segment, ...extent, reason, ...extra });
      if (reason) { issue(reason, { word }); continue; }
      if ((k && rows[k - 1].through > Math.max(start, lo) + EPS) || rows[k + 1]?.start < Math.min(end, hi) - EPS) {
        issue('overlappingCues'); continue;
      }
      let shown = text, left = start, right = end;
      let kept;
      if (!words) {
        if (start < lo - EPS || end > hi + EPS) { issue('clippedCue'); continue; }
        if (requireWords) { issue('missingWords'); continue; }
      } else {
        kept = [];
        for (const [i, w] of words.entries()) {
          if (w.end <= lo + EPS || w.start >= hi - EPS) continue;
          if (w.start < lo - EPS || w.end > hi + EPS) issue('clippedWord', { word: i + 1, text: w.text, ...bounds(w.start, w.end) });
          else kept.push(w);
        }
        if (!kept.length) continue;
        if (kept.length !== words.length) {
          shown = text.slice(kept[0].left, kept.at(-1).right);
          issue('partialPhrase');
        }
        if (left < lo - EPS) left = kept[0].start;
        if (right > hi + EPS) right = kept.at(-1).end;
      }
      const at = frame(edit(left), fps) / fps, to = frame(edit(right), fps) / fps;
      if (at >= to) { issue('subframeCue'); continue; }
      let mapped;
      if (kept) {
        // The compiler stores absolute seconds relative to the snapped caption and checks hundredths there.
        const time = (s) => Math.min(to, Math.max(at, edit(s)));
        const tick = (s) => Math.round(Math.round((s - at) * 1e6) / 1e6 * 100);
        mapped = kept.map((w) => ({ text: w.text, start: time(w.start), end: time(w.end) }));
        const short = mapped.findIndex((w) => tick(w.start) >= tick(w.end));
        if (short >= 0) { issue('wordPrecision', { word: words.indexOf(kept[short]) + 1, ...bounds(kept[short].start, kept[short].end) }); continue; }
      }
      if (ids.size + captions.length >= 600) throw new Error('Split the edit at a phrase boundary: the editor takes at most 600 items.');
      let id;
      do { id = `W${++serial}`; } while (ids.has(id));
      if (at > cursor) gaps.push({ at: cursor, to: at });
      captions.push({ id, at, to, text: shown, ...(mapped && { words: mapped }) });
      cursor = to;
    }
    if (cursor < last.to) gaps.push({ at: cursor, to: last.to });
  }
  if (!captions.length && !unresolved.length) problem({ reason: runs.length ? 'noSelectedSpeech' : 'allMuted' });
  return { ok: !unresolved.length, plan: { fps, captions }, cuts: spans, unresolved, gaps };
}

function main([file, ...args]) {
  if (file === '--help') return { ok: true, usage };
  const options = new Map();
  for (let i = 0; i < args.length; i++) {
    const key = args[i];
    if (options.has(key) || !['--plan', '--seconds', '--offset', '--require-words', '--media'].includes(key)) throw new Error(usage);
    if (key === '--require-words') options.set(key, true);
    else if (!args[++i] || args[i].startsWith('--')) throw new Error(usage);
    else options.set(key, args[i]);
  }
  if (!file || !options.has('--plan') || !options.has('--seconds')) throw new Error(usage);
  const plan = JSON.parse(readLocal(options.get('--plan')));
  const media = {};
  for (const pair of options.get('--media')?.split(',') ?? []) {
    const [, slot, value] = /^([A-Za-z0-9][A-Za-z0-9_-]{0,19})=(.+)$/.exec(pair.trim()) ?? [];
    if (!slot || slot === 'src' || Object.hasOwn(media, slot) || !(Number(value) > 0)) throw new Error(usage);
    media[slot] = Number(value);
  }
  return mapTiming(readLocal(file), extname(file).toLowerCase(), plan, Number(options.get('--seconds')), Number(options.get('--offset') ?? 0), options.has('--require-words'), media);
}

if (process.argv[1] && existsSync(process.argv[1]) && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  try {
    const result = main(process.argv.slice(2));
    console.log(JSON.stringify(result));
    process.exitCode = result.ok ? 0 : 1;
  } catch (e) {
    const error = e instanceof SyntaxError ? 'Check the JSON syntax.' : e.code || e instanceof TypeError ? 'Check the local files, UTF-8 encoding and plan structure.' : e.message;
    console.log(JSON.stringify({ ok: false, error }));
    process.exitCode = 2;
  }
}
