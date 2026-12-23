#!/usr/bin/env node
// Foreground only. The host owns the session, file choice and all shuut calls.
import { spawnSync } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import {
  closeSync, constants, existsSync, fstatSync, fsyncSync, lstatSync, mkdirSync, openSync,
  opendirSync, readSync, realpathSync, renameSync, unlinkSync, writeFileSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { extname, isAbsolute, join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const USAGE = 'node replays.mjs scan [--wait 5..120] [--limit 1..10] [--finished-file NAME] | pending [--limit 1..10] [--page n] | dismiss --id ID | select --id ID [--start seconds --end seconds] [--origin seconds] [--reactions "[[second,count]]"] ; every command requires --dir /absolute/replay-folder --authorized';
const TYPES = new Map([['.mp4', 'video/mp4'], ['.mov', 'video/quicktime'], ['.webm', 'video/webm'], ['.mkv', null]]);
const MAX_ENTRIES = 2048;
// media_upload accepts a single video up to this many bytes (worker/routes/files.ts VIDEO_BIG_MAX).
const UPLOAD_BYTES = 1_000_000_000;
const QUIET_MS = 3000;
const READ = constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK;
const HEX = /^[a-f0-9]{64}$/;
const sha = (value) => createHash('sha256').update(value).digest('hex');
const stat = (path) => lstatSync(path, { bigint: true, throwIfNoEntry: false });
const info = (fd) => fstatSync(fd, { bigint: true });
const identity = (s) => `${s.dev}:${s.ino}`;
const signature = (s) => `${identity(s)}:${s.size}:${s.mtimeNs}:${s.ctimeNs}`;
const single = (s) => s?.isFile() && s.nlink === 1n;
const owned = (s) => s.uid === BigInt(process.getuid()) && !(s.mode & 0o077n);
const json = (text) => { try { return JSON.parse(text); } catch { return null; } };

class ReplayError extends Error {}
function requireThat(condition, message) {
  if (!condition) throw new ReplayError(message);
}

function options([action, ...args]) {
  const flags = { scan: ['wait', 'limit', 'finished-file'], pending: ['limit', 'page'], dismiss: ['id'], select: ['id', 'start', 'end', 'origin', 'reactions'] };
  requireThat(Object.hasOwn(flags, action), USAGE);
  const allowed = new Set(['dir', 'authorized', ...flags[action]]);
  /** @type {Record<string, any>} */
  const opt = { action };
  for (let i = 0; i < args.length; i++) {
    const key = args[i].slice(2);
    requireThat(args[i].startsWith('--') && allowed.delete(key), USAGE);
    opt[key] = key === 'authorized' ? true : args[++i];
    requireThat(opt[key], USAGE);
  }
  requireThat(opt.authorized, 'Only use --authorized after the broadcaster permits this local folder and session.');
  requireThat(opt.dir && isAbsolute(opt.dir) && !opt.dir.startsWith('//') && !opt.dir.split('/').includes('..'), USAGE);
  opt.dir = resolve(opt.dir);
  const finished = opt['finished-file'];
  if (finished !== undefined) requireThat(!finished.startsWith('.') && !/[/\\\p{Cc}\p{Cf}]/u.test(finished) && /\.(?:webm|mkv)$/i.test(finished),
    'Use the exact basename of one MKV or WebM the broadcaster has confirmed is finished.');
  if (flags[action].includes('id')) requireThat(HEX.test(opt.id), 'Use exactly one id from scan or pending.');
  for (const [key, min, max, fallback] of [['wait', 5, 120, 15], ['limit', 1, 10, 3], ['page', 1, MAX_ENTRIES, 1]]) {
    const value = opt[key] ?? fallback;
    requireThat(/^\d+$/.test(value) && +value >= min && +value <= max, USAGE);
    opt[key] = +value;
  }
  for (const key of ['start', 'end', 'origin']) {
    if (opt[key] === undefined) continue;
    requireThat(/^\d+(?:\.\d+)?$/.test(opt[key]) && +opt[key] <= Number.MAX_SAFE_INTEGER, 'Times must be finite non-negative seconds.');
    opt[key] = +opt[key];
  }
  requireThat((opt.start === undefined && opt.end === undefined) || opt.start < opt.end, 'Provide both start and end in source seconds, start before end.');
  if (opt.reactions !== undefined) {
    const rows = opt.reactions.length <= 8192 && json(opt.reactions);
    requireThat(Array.isArray(rows) && rows.length <= 200 && rows.every((r, i) => Array.isArray(r) && r.length === 2 &&
      Number.isFinite(r[0]) && r[0] >= 0 && (!i || rows[i - 1][0] < r[0]) && Number.isSafeInteger(r[1]) && r[1] >= 0),
    'Only sorted, unique [source second, aggregate count] pairs are accepted (up to 200).');
    opt.reactions = rows;
  }
  return opt;
}

function folder(path, privateDir = false) {
  const s = stat(path);
  requireThat(s?.isDirectory() && realpathSync.native(path) === path && (!privateDir || owned(s)),
    'Use a real, unlinked local folder and private replay state.');
  return identity(s);
}

// Never follow an existing output, and never clean up a different file at the same name.
function exclusive(path, write) {
  const fd = openSync(path, 'wx', 0o600);
  const key = identity(info(fd));
  try {
    const result = write(fd);
    fsyncSync(fd);
    const s = stat(path);
    requireThat(single(s) && owned(s) && identity(s) === key && signature(s) === signature(info(fd)), 'Output changed. Stop and inspect the folder.');
    return result;
  } catch (error) {
    const s = stat(path);
    if (single(s) && identity(s) === key) unlinkSync(path);
    throw error;
  } finally { closeSync(fd); }
}

function load(path, root) {
  const s = stat(path);
  if (!s) return {};
  const bad = 'Replay history is invalid or belongs to another folder. Leave it intact and inspect it locally.';
  requireThat(single(s) && owned(s) && s.size <= 1024 * 1024, bad);
  const fd = openSync(path, READ);
  try {
    const data = Buffer.alloc(Number(s.size));
    requireThat(signature(info(fd)) === signature(s) && readSync(fd, data) === data.length, bad);
    const saved = json(data.toString());
    const records = saved?.records;
    requireThat(saved?.version === 1 && saved.root === root && records && typeof records === 'object' && !Array.isArray(records) &&
      Object.entries(records).every(([id, r]) => HEX.test(id) && HEX.test(r?.digest) && Number.isFinite(r.seconds) && r.seconds > 0 &&
        ['pending', 'dismissed', 'selected'].includes(r.status)), bad);
    return records;
  } finally { closeSync(fd); }
}

function inspect(path) {
  const s = stat(path);
  return single(s) && s.size > 0n && s.size <= 4_000_000_000n ? s : null;
}

function inventory(dir, root) {
  const list = [];
  const stream = opendirSync(dir);
  let ignored = 0;
  try {
    for (let n = 0, entry; (entry = stream.readSync()); n++) {
      requireThat(n < MAX_ENTRIES, 'Use a smaller dedicated replay folder (at most 2048 entries).');
      const { name } = entry;
      const ext = extname(name).toLowerCase();
      if (!TYPES.has(ext) || name.startsWith('.')) continue;
      const path = join(dir, name);
      const s = inspect(path);
      if (!s || /[\p{Cc}\p{Cf}\uFFFD]|(?:^|[._-])(?:tmp|temp|part|partial|incomplete)\./iu.test(name)) { ignored++; continue; }
      const sig = signature(s);
      const id = sha(`${root}\0${name}\0${sig}`);
      list.push({ id, name, ext, path, sig, bytes: Number(s.size), modified: Number(s.mtimeMs) });
    }
  } finally { stream.closeSync(); }
  list.sort((a, b) => a.modified - b.modified || a.id.localeCompare(b.id));
  return { list, ignored };
}

function same(file, fd) {
  const s = inspect(file.path);
  return !!s && signature(s) === file.sig && (fd === undefined || signature(info(fd)) === file.sig);
}

// A paused recorder may already have readable packets. A streaming Matroska Segment has no
// trustworthy end marker. Only consider it after the broadcaster confirms this one file.
function closed(fd, file, finished) {
  const buf = Buffer.alloc(16);
  const at = (pos) => readSync(fd, buf, 0, 16, pos);
  if (file.ext === '.mkv' || file.ext === '.webm') {
    function element(pos) {
      const got = at(pos);
      if (got < 2 || !buf[0]) return null;
      const idBytes = Math.clz32(buf[0]) - 23;
      if (idBytes > 4 || got <= idBytes || !buf[idBytes]) return null;
      const tag = buf.readUIntBE(0, idBytes);
      const length = Math.clz32(buf[idBytes]) - 23;
      if (got < idBytes + length) return null;
      const body = pos + idBytes + length;
      const mask = 255 >> length;
      let size = buf[idBytes] & mask, unknown = size === mask;
      for (let i = 1; i < length; i++) {
        const byte = buf[idBytes + i];
        unknown &&= byte === 255;
        size = size * 256 + byte;
      }
      if (!unknown && size > file.bytes - body) return null;
      return { tag, body, end: unknown ? null : body + size };
    }
    const header = element(0);
    if (header?.tag !== 0x1a45dfa3 || header.end === null) return false;
    const segment = element(header.end);
    if (segment?.tag !== 0x18538067) return false;
    if (segment.end !== null) return segment.end === file.bytes;
    if (finished !== file.name) return false;
    // Require complete top-level elements, including a bounded final Cluster. An unknown
    // Cluster or a read cut short is not proof of a closed recording, even with permission.
    let pos = segment.body, info = false, tracks = false, cluster = false;
    for (let count = 0; pos < file.bytes && count < 65536; count++) {
      const part = element(pos);
      if (!part || part.end === null || part.tag === 0x18538067) return false;
      info ||= part.tag === 0x1549a966 && part.end > part.body;
      tracks ||= part.tag === 0x1654ae6b && part.end > part.body;
      cluster ||= part.tag === 0x1f43b675 && part.end > part.body;
      pos = part.end;
    }
    return pos === file.bytes && info && tracks && cluster;
  }
  let pos = 0, media = false, index = false, fragments = false, last;
  for (let n = 0; pos < file.bytes && n < 65536; n++) {
    const got = at(pos);
    if (got < 8) return false;
    const len = buf.readUInt32BE();
    const bytes = len === 1 && got === 16 ? Number(buf.readBigUInt64BE(8)) : len;
    if (bytes < (len === 1 ? 16 : 8) || bytes > file.bytes - pos) return false;
    last = buf.toString('latin1', 4, 8);
    media ||= last === 'mdat' && bytes > (len === 1 ? 16 : 8);
    index ||= last === 'moov';
    fragments ||= last === 'moof';
    pos += bytes;
  }
  return pos === file.bytes && media && index && (!fragments || last === 'mfra');
}

function probeVideo(fd, ext, timeout) {
  const demuxer = ext === '.mkv' || ext === '.webm' ? 'matroska' : 'mov';
  // Only an inherited, verified descriptor. No playlist autodetection or network protocols.
  const result = spawnSync('ffprobe', ['-v', 'warning', '-protocol_whitelist', 'file', '-f', demuxer,
    '-select_streams', 'V:0', '-count_packets', '-show_entries', 'format=duration:stream=width,height,nb_read_packets',
    '-of', 'json', '/dev/fd/3'], { stdio: ['ignore', 'pipe', 'pipe', fd], encoding: 'utf8', env: { PATH: process.env.PATH },
    maxBuffer: 65536, timeout, killSignal: 'SIGKILL' });
  requireThat(!result.error || result.error.code === 'ETIMEDOUT', 'A working local ffprobe on PATH is required.');
  if (result.status !== 0 || result.stderr.trim()) return null;
  const data = json(result.stdout);
  const v = data?.streams?.[0];
  const seconds = Number(data?.format?.duration);
  return v?.width > 0 && v.height > 0 && +v.nb_read_packets > 0 && Number.isFinite(seconds) && seconds > 0 ? seconds : null;
}

// Positional reads: ffprobe may have moved this descriptor's seek position.
function digest(fd, file, remaining, out) {
  const hash = createHash('sha256');
  const chunk = Buffer.allocUnsafe(Math.min(file.bytes, 1024 * 1024));
  for (let pos = 0; pos < file.bytes;) {
    if (remaining() <= 0) return null;
    const bytes = readSync(fd, chunk, 0, Math.min(chunk.length, file.bytes - pos), pos);
    if (!bytes) return null;
    const part = chunk.subarray(0, bytes);
    hash.update(part);
    if (out !== undefined) writeFileSync(out, part);
    pos += bytes;
  }
  return same(file, fd) ? hash.digest('hex') : null;
}

function withFile(file, use) {
  if (!same(file)) return null;
  let fd;
  try { fd = openSync(file.path, READ); } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ELOOP') return null;
    throw error;
  }
  try { return same(file, fd) ? use(fd) : null; } finally { closeSync(fd); }
}

function summary(file, record) {
  return { id: file.id, name: file.name, bytes: file.bytes, modifiedUtc: new Date(file.modified).toISOString(), seconds: record.seconds };
}

async function scan(ctx, { now, sleep, probe }) {
  const { dir, limit, wait } = ctx.opt;
  const deadline = now() + wait * 1000;
  const left = () => Math.floor(deadline - now());
  const first = new Map(), skipped = new Set();
  let ignored, settling, more = false;
  const needsExcerpt = [];
  const found = [];
  while (left() > 0) {
    ctx.check();
    const batch = inventory(dir, ctx.root);
    ignored = batch.ignored;
    needsExcerpt.length = 0;
    settling = 0;
    if (ctx.opt['finished-file'] !== undefined) {
      const chosen = batch.list.find((f) => f.name === ctx.opt['finished-file']);
      requireThat(chosen && chosen.sig === ctx.finishedSig, 'The confirmed recording changed or is missing. Confirm the finished file again.');
    }
    const present = new Set(batch.list.map((file) => file.id));
    for (const id of first.keys()) if (!present.has(id)) first.delete(id);
    for (const file of batch.list) {
      if (ctx.opt['finished-file'] !== undefined && file.name !== ctx.opt['finished-file']) continue;
      if (file.bytes > UPLOAD_BYTES) {
        if (needsExcerpt.length < limit) needsExcerpt.push({ name: file.name, bytes: file.bytes });
        continue;
      }
      const { id } = file;
      if (ctx.records[id] || skipped.has(id)) continue;
      if (found.length === limit || left() <= 0) { more = true; break; }
      if (!first.has(id)) first.set(id, now());
      if (now() - first.get(id) < QUIET_MS) { settling++; continue; }
      const record = withFile(file, (fd) => {
        if (!closed(fd, file, ctx.opt['finished-file']) || left() <= 0) return null;
        const seconds = probe(fd, file.ext, Math.max(1, Math.min(15000, left())));
        if (!seconds || !same(file, fd)) return null;
        const hash = digest(fd, file, left);
        return hash && { seconds, digest: hash, status: 'pending' };
      });
      if (record) found.push({ file, record });
      else skipped.add(id);
    }
    if (found.length || left() <= 0) break;
    await sleep(Math.min(1000, left()));
  }
  ctx.check();
  const items = [];
  for (const { file, record } of found) {
    if (!same(file)) { skipped.add(file.id); continue; }
    ctx.records[file.id] = record;
    items.push(summary(file, record));
  }
  return { items, needsExcerpt, ignored, settling, unverified: skipped.size, more, timedOut: left() <= 0 };
}

function select(ctx, file, record, now) {
  // Older sessions may already have an oversized pending entry.
  requireThat(file.bytes <= UPLOAD_BYTES, 'Provide a finished excerpt no larger than 1 GB. Nothing was copied.');
  const { start = 0, end = record.seconds, origin = null, reactions = [] } = ctx.opt;
  requireThat(end <= record.seconds && reactions.every(([at]) => at < record.seconds), 'Range or reaction outside this source.');
  const original = join(ctx.store, `${file.id}${file.ext}`);
  const prior = stat(original);
  const interrupted = single(prior) && owned(prior) && prior.size < BigInt(file.bytes);
  const path = interrupted ? join(ctx.store, `${file.id}-${randomUUID()}${file.ext}`) : original;
  const deadline = now() + 120000;
  const left = () => deadline - now();
  const copied = withFile(file, (fd) => {
    // History may still say pending after a crash between fsync and the history rename.
    // Never replace a path or trust an old copy without checking both sets of bytes.
    if (single(prior) && owned(prior) && prior.size === BigInt(file.bytes)) {
      const existing = { path, bytes: file.bytes, sig: signature(prior) };
      requireThat(digest(fd, file, left) === record.digest &&
        withFile(existing, (saved) => digest(saved, existing, left)) === record.digest,
      'An existing snapshot does not match. Leave it intact and inspect it locally.');
      ctx.check();
      return true;
    }
    return exclusive(path, (out) => {
      requireThat(digest(fd, file, left, out) === record.digest && info(out).size === BigInt(file.bytes),
        'Source changed or copy timed out. Do not upload.');
      ctx.check();
      return true;
    });
  });
  requireThat(copied && same(file), 'Source changed. Scan again.');
  record.status = 'selected';
  return { ...summary(file, record), path, sha256: record.digest, mime: TYPES.get(file.ext),
    ...(interrupted ? { partialCopyRetained: true } : {}),
    range: { start, end }, origin, broadcastRange: origin === null ? null : { start: origin + start, end: origin + end },
    reactions: reactions.filter(([at]) => start <= at && at < end) };
}

export async function runReplays(argv, { now = () => performance.now(), sleep = delay, probe = probeVideo } = {}) {
  const opt = options(argv);
  const { action, dir, id } = opt;
  requireThat(constants.O_NOFOLLOW && process.getuid && existsSync('/dev/fd') && dir !== '/' && dir !== homedir(),
    'Use a dedicated local folder on a system with POSIX file descriptors.');
  const dirKey = folder(dir);
  const root = sha(`${dir}\0${dirKey}`);
  const store = join(dir, '.shuut-replays');
  if (!stat(store)) {
    requireThat(action === 'scan', 'Scan this folder first.');
    try { mkdirSync(store, { mode: 0o700 }); } catch (error) { if (error.code !== 'EEXIST') throw error; }
  }
  const storeKey = folder(store, true);
  const lock = join(store, 'lock');
  requireThat(!stat(lock), 'Replay folder busy. Check the other host before recovering an interrupted session.');
  const owner = openSync(lock, 'wx', 0o600);
  const lockKey = identity(info(owner));
  const check = () => {
    const s = stat(lock);
    requireThat(single(s) && identity(s) === lockKey && folder(dir) === dirKey && folder(store, true) === storeKey,
      'Replay folder or lock changed. Do not upload.');
  };
  let failed = false;
  try {
    check();
    const history = join(store, 'history.json');
    const records = load(history, root);
    const confirmed = opt['finished-file'] === undefined ? null : inspect(join(dir, opt['finished-file']));
    const ctx = { opt, store, root, records, check, finishedSig: confirmed ? signature(confirmed) : null };
    let result;
    if (action === 'scan') {
      result = await scan(ctx, { now, sleep, probe });
      const present = new Set(inventory(dir, root).list.map((f) => f.id));
      for (const key of Object.keys(records)) if (!present.has(key)) delete records[key];
      result.items = result.items.filter((item) => present.has(item.id));
    } else {
      const { list } = inventory(dir, root);
      if (action === 'pending') {
        const entries = list.filter((f) => records[f.id]?.status === 'pending');
        const index = (opt.page - 1) * opt.limit;
        return { ok: true, items: entries.slice(index, index + opt.limit).map((f) => summary(f, records[f.id])),
          more: entries.length > index + opt.limit, total: entries.length };
      }
      const file = list.find((f) => f.id === id);
      requireThat(file && records[id]?.status === 'pending', 'Not pending: changed, missing, dismissed, already selected, or from another folder.');
      if (action === 'dismiss') {
        records[id].status = 'dismissed';
        result = { dismissed: id };
      } else result = select(ctx, file, records[id], now);
    }
    check();
    const temp = join(store, `${randomUUID()}.tmp`);
    exclusive(temp, (fd) => writeFileSync(fd, JSON.stringify({ version: 1, root, records })));
    check();
    renameSync(temp, history);
    return { ok: true, ...result };
  } catch (error) {
    failed = true;
    throw error;
  } finally {
    try {
      // Keep the descriptor live during the identity check. Never unlink someone else's
      // replacement lock, and never hide the original failure with a cleanup failure.
      check();
      unlinkSync(lock);
    } catch (error) {
      if (!failed) throw error;
    } finally { closeSync(owner); }
  }
}

if (process.argv[1] && existsSync(process.argv[1]) && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  try {
    const argv = process.argv.slice(2);
    console.log(JSON.stringify(argv[0] === '--help' ? { ok: true, help: USAGE } : await runReplays(argv)));
  } catch (error) {
    const message = error instanceof ReplayError ? error.message : `Local replay operation failed (${error.code ?? 'unknown'}). Check the folder before continuing.`;
    console.log(JSON.stringify({ ok: false, error: message }));
    process.exitCode = 1;
  }
}
