#!/usr/bin/env node
// clip-shorts helper for hosts with a shell. Node 18+, no packages; needs ffmpeg and ffprobe.
// Prints one JSON line on stdout per command (progress goes to stderr). Never changes or deletes the source file.
//
//   node shorts.mjs probe <video>                        length, size, picture, audio tracks (loudness per track when there are several)
//   node shorts.mjs shrink <video> [options]             a copy under the 1 GB upload limit (<= 1080p, H.264/AAC, faststart)
//       --out <file>          output path (default: <name>.shorts.mp4 next to the source)
//       --audio <n[,m]>       audio track(s) to keep, numbered from 1 as in probe; several are mixed (OBS: mic + game)
//       --start <s> --end <s> keep only this part (seconds or h:mm:ss)
//       --target-bytes <n>    size to aim for (default 950000000)
//       --force               re-encode even when the file already fits
//   node shorts.mjs check-render <mp4> [--size WxH] [--fps n]   checks a finished short (see references/checks.md)
//
// ffmpeg is found in this order: SHORTS_FFMPEG (ffprobe next to it, or SHORTS_FFPROBE), PATH, then common install folders.
// Exit codes: 0 done / all checks passed, 1 a check failed or the job could not finish, 2 bad arguments or ffmpeg missing.
import { spawn, spawnSync } from 'node:child_process';
import { closeSync, existsSync, openSync, readSync, realpathSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, delimiter, dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** shuut media_upload takes one video up to 1 GB (1,000,000,000 bytes) */
const UPLOAD_LIMIT = 1_000_000_000;
/** default size to aim for: 5% under the limit, because a bitrate target can overshoot by a few percent */
const DEFAULT_TARGET = 950_000_000;
/** MP4 container and index overhead taken off the byte budget before splitting it into audio and video */
const CONTAINER_SHARE = 0.03;
/** AAC stereo at 48 kHz: 128 kb/s keeps speech and game sound clean for transcription and the shorts */
const AUDIO_KBPS = 128;
/**
 * Video bitrate ceilings (kb/s) per output height: above these a re-encode wastes bytes, so the copy is smaller than the
 * budget. 1080p values follow YouTube's upload guidance (8 Mb/s at 30 fps, 12 at 60); lower rungs scale with pixel count.
 */
const CEILING = { 1080: [8000, 12000], 720: [5000, 7500], 540: [2500, 4000] };
/** below this bitrate per rung the picture breaks up at that height, so the next lower height is used */
const FLOOR = { 1080: 2500, 720: 1200, 540: 500 };
/** at this video bitrate or less, frames above 30 fps cost more than they show: cap at 30 */
const FPS_CAP_BELOW_KBPS = 1500;
/** check-render targets (shorts platforms and references/checks.md) */
const LOUDNESS = { target: -14, tolerance: 1.5, truePeakMax: -1 };
const MIN_KBPS = { 30: 8000, 60: 12000 };

const IS_WIN = process.platform === 'win32';
const exe = (name) => (IS_WIN ? `${name}.exe` : name);

function findTool(name) {
  const envName = `SHORTS_${name.toUpperCase()}`;
  if (process.env[envName]) return existsSync(process.env[envName]) ? process.env[envName] : null;
  if (name === 'ffprobe' && process.env.SHORTS_FFMPEG) {
    const next = join(dirname(process.env.SHORTS_FFMPEG), exe('ffprobe'));
    if (existsSync(next)) return next;
  }
  const dirs = [
    ...(process.env.PATH ?? '').split(delimiter).filter(Boolean),
    join(homedir(), '.ttoodesk', 'bin'),
    '/opt/homebrew/bin',
    '/usr/local/bin',
    '/usr/bin',
    'C:\\ffmpeg\\bin',
  ];
  for (const d of dirs) {
    const p = join(d, exe(name));
    if (existsSync(p)) return p;
  }
  return null;
}

function out(obj, code = 0) {
  process.stdout.write(`${JSON.stringify(obj)}\n`);
  process.exit(code);
}

function fail(error, hint, code = 1, extra = {}) {
  out({ ok: false, error, hint, ...extra }, code);
}

function tools() {
  const ffmpeg = findTool('ffmpeg');
  const ffprobe = findTool('ffprobe');
  if (!ffmpeg || !ffprobe) {
    fail('ffmpeg_missing', 'Install ffmpeg (macOS: brew install ffmpeg, Windows: winget install Gyan.FFmpeg, Linux: the ffmpeg package) or set SHORTS_FFMPEG to its path. Without it, upload the file as it is if it is under 1 GB.', 2, { ffmpeg, ffprobe });
  }
  return { ffmpeg, ffprobe };
}

function run(bin, args) {
  const r = spawnSync(bin, args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  return { code: r.status ?? 1, stdout: r.stdout ?? '', stderr: r.stderr ?? '' };
}

/** "1:02:03.5" | "93.5" → seconds */
function seconds(v, what) {
  if (v === undefined) return undefined;
  const parts = String(v).split(':').map(Number);
  if (parts.some((n) => !Number.isFinite(n) || n < 0) || parts.length > 3) fail('bad_argument', `${what} must be seconds or h:mm:ss, got ${v}.`, 2);
  return parts.reduce((acc, n) => acc * 60 + n, 0);
}

function parseArgs(argv) {
  const opts = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--force') opts.force = true;
    else if (a.startsWith('--')) {
      if (i + 1 >= argv.length) fail('bad_argument', `${a} needs a value.`, 2);
      opts[a.slice(2)] = argv[++i];
    } else opts._.push(a);
  }
  return opts;
}

function rate(s) {
  if (!s || s === '0/0') return null;
  const [n, d] = s.split('/').map(Number);
  return d ? Math.round((n / d) * 1000) / 1000 : n;
}

function ffprobeJson(ffprobe, file) {
  const r = run(ffprobe, ['-v', 'error', '-show_format', '-show_streams', '-of', 'json', file]);
  if (r.code !== 0) fail('probe_failed', `ffprobe could not read ${basename(file)}: ${r.stderr.trim().split('\n').pop()}`);
  return JSON.parse(r.stdout);
}

function describe(ffprobe, file) {
  const info = ffprobeJson(ffprobe, file);
  const streams = info.streams ?? [];
  const v = streams.find((s) => s.codec_type === 'video' && !(s.disposition?.attached_pic));
  const rotation = Math.abs(Number(v?.tags?.rotate ?? v?.side_data_list?.find((d) => d.rotation !== undefined)?.rotation ?? 0)) % 180 === 90;
  const audio = streams.filter((s) => s.codec_type === 'audio').map((s, i) => ({
    track: i + 1,
    codec: s.codec_name,
    channels: s.channels,
    sample_rate: Number(s.sample_rate) || null,
    language: s.tags?.language ?? null,
    title: s.tags?.title ?? s.tags?.handler_name ?? null,
  }));
  return {
    file: resolve(file),
    bytes: statSync(file).size,
    seconds: Number(info.format?.duration) || null,
    format: info.format?.format_name ?? null,
    bit_rate: Number(info.format?.bit_rate) || null,
    video: v
      ? {
          codec: v.codec_name,
          width: rotation ? v.height : v.width,
          height: rotation ? v.width : v.height,
          fps: rate(v.avg_frame_rate) ?? rate(v.r_frame_rate),
          pix_fmt: v.pix_fmt ?? null,
          bit_rate: Number(v.bit_rate) || null,
        }
      : null,
    audio,
  };
}

/** media_upload takes MP4, MOV and WebM video (not MKV, which OBS records by default) */
function uploadType(d, file) {
  return ['.mp4', '.mov', '.m4v', '.webm'].includes(extname(file).toLowerCase()) && /mp4|mov|webm|matroska/.test(d.format ?? '');
}

/** mean and max volume of one audio track over a 60 s sample from the middle (cheap: no full decode) */
function trackLevel(ffmpeg, file, track, duration) {
  const start = duration && duration > 120 ? Math.floor(duration / 2 - 30) : 0;
  const r = run(ffmpeg, ['-hide_banner', '-nostats', '-ss', String(start), '-t', '60', '-i', file, '-map', `0:a:${track - 1}`, '-af', 'volumedetect', '-f', 'null', '-']);
  const mean = /mean_volume:\s*(-?[\d.]+|-inf) dB/.exec(r.stderr)?.[1];
  const max = /max_volume:\s*(-?[\d.]+|-inf) dB/.exec(r.stderr)?.[1];
  const num = (x) => (x === undefined ? null : x === '-inf' ? -Infinity : Number(x));
  return { mean_db: num(mean), max_db: num(max) };
}

function probe(file) {
  const { ffmpeg, ffprobe } = tools();
  const d = describe(ffprobe, file);
  if (d.audio.length > 1) for (const a of d.audio) Object.assign(a, trackLevel(ffmpeg, file, a.track, d.seconds));
  const over = d.bytes > UPLOAD_LIMIT;
  const hints = [];
  if (!d.video) hints.push('No video stream: shorts need a video.');
  if (d.audio.length === 0) hints.push('No sound: shorts can still be cut from the picture, but there will be no captions.');
  if (d.audio.length > 1) hints.push('Several audio tracks (OBS recordings often have the full mix on track 1 and the mic alone on another): shrink keeps track 1 unless you pass --audio; a silent track shows mean_db near -91 or -inf.');
  if (over) hints.push(`Over the 1 GB upload limit: run shrink (or pass --start/--end to keep a part).`);
  else if (!uploadType(d, file)) hints.push('Under 1 GB but not an upload type (MP4, MOV, WebM): run shrink, which copies it into MP4 without re-encoding when it can.');
  else hints.push('Fits the 1 GB upload limit: upload it as it is.');
  if (d.seconds && d.seconds > 4 * 3600) hints.push('Longer than 4 hours: shorts refuses sources over 4 hours (ranges does not get around it); keep a part of 4 hours or less with --start/--end and upload that.');
  out({ ok: true, ...d, over_upload_limit: over, hint: hints.join(' ') });
}

/** height rung, fps and video bitrate for a byte budget */
/**
 * Whether `out` names the source itself: the same path, or another name for the same file (a symbolic or hard link,
 * a linked folder). ffmpeg -y writes through such a name and overwrites the source, so compare the files, not the paths.
 */
export function sameFile(source, out) {
  if (resolve(source) === resolve(out)) return true;
  if (!existsSync(out)) return false;
  const a = statSync(source);
  const b = statSync(out);
  return a.dev === b.dev && a.ino === b.ino;
}

export function shrinkSettings({ seconds: dur, height, fps, targetBytes }) {
  const budgetKbps = (targetBytes * (1 - CONTAINER_SHARE) * 8) / dur / 1000;
  const videoKbps = Math.floor(budgetKbps - AUDIO_KBPS);
  const rungs = [1080, 720, 540].filter((h) => h <= Math.max(height, 540));
  for (const h of rungs) {
    if (videoKbps < FLOOR[h] && h !== 540) continue;
    if (videoKbps < FLOOR[540]) return null;
    const outFps = Math.min(fps || 30, 60, videoKbps <= FPS_CAP_BELOW_KBPS ? 30 : 60);
    const ceiling = CEILING[h][outFps > 30 ? 1 : 0];
    return { height: Math.min(h, height), fps: outFps, videoKbps: Math.min(videoKbps, ceiling) };
  }
  return null;
}

function encoders(ffmpeg) {
  const r = run(ffmpeg, ['-hide_banner', '-encoders']);
  return { x264: /\blibx264\b/.test(r.stdout), vt: /\bh264_videotoolbox\b/.test(r.stdout) };
}

function encode(ffmpeg, args, total) {
  return new Promise((done) => {
    const p = spawn(ffmpeg, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let err = '';
    let shown = -1;
    let buf = '';
    p.stdout.on('data', (chunk) => {
      buf += chunk;
      let nl;
      while ((nl = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, nl);
        buf = buf.slice(nl + 1);
        const m = /^out_time_(?:us|ms)=(\d+)/.exec(line);
        if (m && total) {
          const pct = Math.min(100, Math.floor((Number(m[1]) / 1e6 / total) * 100));
          if (pct >= shown + 10) {
            shown = pct - (pct % 10);
            process.stderr.write(`shrink: ${shown}%\n`);
          }
        }
      }
    });
    p.stderr.on('data', (chunk) => {
      err = (err + chunk).slice(-4000);
    });
    p.on('close', (code) => done({ code: code ?? 1, stderr: err }));
  });
}

async function shrink(file, opts) {
  const { ffmpeg, ffprobe } = tools();
  const d = describe(ffprobe, file);
  if (!d.video) fail('no_video', 'This file has no video stream.');
  const start = seconds(opts.start, '--start') ?? 0;
  const end = seconds(opts.end, '--end') ?? d.seconds;
  if (!(end > start)) fail('bad_argument', `--end (${end}) must be after --start (${start}).`, 2);
  const dur = Math.min(end, d.seconds ?? end) - start;
  const targetBytes = Number(opts['target-bytes'] ?? DEFAULT_TARGET);
  if (!(targetBytes > 1e6) || targetBytes > UPLOAD_LIMIT) fail('bad_argument', `--target-bytes must be between 1000000 and ${UPLOAD_LIMIT}.`, 2);
  const tracks = opts.audio ? String(opts.audio).split(',').map(Number) : d.audio.length ? [1] : [];
  if (tracks.some((t) => !Number.isInteger(t) || t < 1 || t > d.audio.length)) fail('bad_argument', `--audio picks tracks 1-${d.audio.length} (see probe).`, 2);
  const cut = opts.start !== undefined || opts.end !== undefined;
  // already uploadable: say so. Under the limit in another container (OBS records MKV): copy the streams into MP4 (seconds, no quality loss)
  if (!cut && !opts.force && !opts.audio && d.bytes <= UPLOAD_LIMIT) {
    if (uploadType(d, file)) out({ ok: true, skipped: true, file: d.file, bytes: d.bytes, hint: 'Already fits the 1 GB upload limit in an upload type: upload it as it is (pass --force to re-encode anyway).' });
    if (d.video.codec === 'h264' && d.audio.every((a) => a.codec === 'aac')) {
      const copyTo = resolve(opts.out ?? join(dirname(file), `${basename(file, extname(file))}.shorts.mp4`));
      if (sameFile(file, copyTo)) fail('bad_argument', '--out must not be the source file (or a link to it).', 2);
      const r = run(ffmpeg, ['-hide_banner', '-nostats', '-loglevel', 'error', '-y', '-i', file, '-map', '0:v:0', ...(d.audio.length ? ['-map', '0:a:0'] : []), '-c', 'copy', '-movflags', '+faststart', copyTo]);
      if (r.code === 0 && statSync(copyTo).size <= UPLOAD_LIMIT) out({ ok: true, remuxed: true, file: copyTo, bytes: statSync(copyTo).size, seconds: d.seconds, audio_tracks: d.audio.length ? [1] : [], hint: 'Same picture and sound in an MP4 file: upload it with media_upload.' });
    }
  }
  const plan = shrinkSettings({ seconds: dur, height: Math.min(d.video.width, d.video.height), fps: d.video.fps, targetBytes });
  if (!plan) fail('too_long_to_fit', `${Math.round(dur / 60)} minutes cannot fit ${Math.round(targetBytes / 1e6)} MB at a watchable quality. Keep a part with --start/--end (about 3 hours fits at 540p), or give shuut a link to the video instead.`, 1, { seconds: dur });
  const enc = encoders(ffmpeg);
  if (!enc.x264 && !enc.vt) fail('no_h264_encoder', 'This ffmpeg has no H.264 encoder (libx264). Install a full ffmpeg build.', 2);
  const outFile = resolve(opts.out ?? join(dirname(file), `${basename(file, extname(file))}.shorts.mp4`));
  if (sameFile(file, outFile)) fail('bad_argument', '--out must not be the source file (or a link to it).', 2);
  // the short side becomes the rung height (portrait sources keep their orientation)
  const landscape = d.video.width >= d.video.height;
  const scale = landscape ? `scale=-2:${plan.height}` : `scale=${plan.height}:-2`;
  const filters = [scale, ...(d.video.fps && d.video.fps > plan.fps + 0.01 ? [`fps=${plan.fps}`] : []), 'format=yuv420p'];
  const audioArgs = tracks.length === 0
    ? ['-an']
    : tracks.length === 1
      ? ['-map', `0:a:${tracks[0] - 1}`, '-c:a', 'aac', '-b:a', `${AUDIO_KBPS}k`, '-ar', '48000', '-ac', '2']
      : ['-filter_complex', `${tracks.map((t) => `[0:a:${t - 1}]`).join('')}amix=inputs=${tracks.length}:normalize=0:duration=longest,alimiter=limit=0.89[mix]`, '-map', '[mix]', '-c:a', 'aac', '-b:a', `${AUDIO_KBPS}k`, '-ar', '48000', '-ac', '2'];
  let kbps = plan.videoKbps;
  for (let attempt = 1; attempt <= 3; attempt++) {
    const videoArgs = enc.x264
      ? ['-c:v', 'libx264', '-preset', 'veryfast', '-profile:v', 'high', '-b:v', `${kbps}k`, '-maxrate', `${Math.round(kbps * 1.5)}k`, '-bufsize', `${kbps * 2}k`]
      : ['-c:v', 'h264_videotoolbox', '-b:v', `${kbps}k`];
    const args = [
      '-hide_banner', '-nostats', '-loglevel', 'error', '-y',
      ...(start > 0 ? ['-ss', String(start)] : []),
      '-i', file,
      ...(cut ? ['-t', String(dur)] : []),
      '-map', '0:v:0', '-vf', filters.join(','), ...videoArgs, '-g', String(Math.round(plan.fps * 2)),
      ...audioArgs,
      '-movflags', '+faststart', '-progress', 'pipe:1',
      outFile,
    ];
    process.stderr.write(`shrink: ${Math.round(dur)} s at ${plan.height}p ${plan.fps} fps, video ${kbps} kb/s (try ${attempt})\n`);
    const r = await encode(ffmpeg, args, dur);
    if (r.code !== 0) fail('encode_failed', `ffmpeg failed: ${r.stderr.trim().split('\n').slice(-2).join(' ')}`);
    const bytes = statSync(outFile).size;
    if (bytes <= UPLOAD_LIMIT) {
      out({ ok: true, file: outFile, bytes, seconds: dur, height: plan.height, fps: plan.fps, video_kbps: kbps, audio_tracks: tracks, source_offset: start, hint: start > 0 ? `This copy starts at ${start} s of the original: add ${start} to times in it to get original times.` : 'Upload this file with media_upload.' });
    }
    // over the limit (a bitrate target can overshoot on hard scenes): try again 15% lower
    kbps = Math.floor(kbps * 0.85);
  }
  fail('still_too_large', 'Three tries stayed over 1 GB. Keep a shorter part with --start/--end.');
}

/** top-level MP4 boxes in file order (reads headers only) */
export function topBoxes(file) {
  const fd = openSync(file, 'r');
  const size = statSync(file).size;
  const boxes = [];
  const head = Buffer.alloc(16);
  try {
    let pos = 0;
    while (pos + 8 <= size && boxes.length < 1000) {
      readSync(fd, head, 0, 16, pos);
      let len = head.readUInt32BE(0);
      const type = head.toString('latin1', 4, 8);
      if (len === 1) len = Number(head.readBigUInt64BE(8));
      else if (len === 0) len = size - pos;
      if (len < 8) break;
      boxes.push(type);
      pos += len;
    }
  } finally {
    closeSync(fd);
  }
  return boxes;
}

function loudness(ffmpeg, file) {
  const r = run(ffmpeg, ['-hide_banner', '-nostats', '-i', file, '-map', '0:a:0', '-af', 'ebur128=peak=true', '-f', 'null', '-']);
  const summary = r.stderr.slice(r.stderr.lastIndexOf('Summary:'));
  const integrated = /I:\s*(-?[\d.]+|-inf) LUFS/.exec(summary)?.[1];
  const peak = /True peak:\s*Peak:\s*(-?[\d.]+|-inf) dBFS/.exec(summary)?.[1];
  const num = (x) => (x === undefined ? null : x === '-inf' ? -Infinity : Number(x));
  return { lufs: num(integrated), true_peak_db: num(peak) };
}

function firstFrameBlack(ffmpeg, file) {
  const r = run(ffmpeg, ['-hide_banner', '-nostats', '-t', '1', '-i', file, '-an', '-vf', 'blackdetect=d=0.04:pix_th=0.10', '-f', 'null', '-']);
  const m = /black_start:\s*([\d.]+)/.exec(r.stderr);
  return m ? Number(m[1]) <= 0.05 : false;
}

function checkRender(file, opts) {
  const { ffmpeg, ffprobe } = tools();
  const d = describe(ffprobe, file);
  const [w, h] = String(opts.size ?? '1080x1920').split('x').map(Number);
  if (!w || !h) fail('bad_argument', '--size is WxH, for example 1080x1920.', 2);
  const checks = [];
  const add = (name, ok, value, want) => checks.push({ name, ok, value, want });
  const v = d.video;
  add('video', !!v, v ? v.codec : null, 'a video stream');
  if (v) {
    add('size', v.width === w && v.height === h, `${v.width}x${v.height}`, `${w}x${h}`);
    add('codec', v.codec === 'h264', v.codec, 'h264');
    add('pixel_format', v.pix_fmt === 'yuv420p', v.pix_fmt, 'yuv420p');
    add('fps', opts.fps ? Math.abs((v.fps ?? 0) - Number(opts.fps)) < 0.05 : (v.fps ?? 0) > 0 && v.fps <= 60.01, v.fps, opts.fps ? Number(opts.fps) : '<= 60 (keep the source fps)');
    const black = firstFrameBlack(ffmpeg, file);
    add('first_frame', !black, black ? 'black' : 'not black', 'not black or empty');
  }
  const a = d.audio[0];
  add('audio', !!a && a.codec === 'aac', a ? a.codec : null, 'aac');
  const boxes = topBoxes(file);
  const moov = boxes.indexOf('moov');
  const mdat = boxes.indexOf('mdat');
  add('faststart', moov >= 0 && (mdat < 0 || moov < mdat), boxes.join(' '), 'moov before mdat');
  const warnings = [];
  if (a) {
    const l = loudness(ffmpeg, file);
    add('loudness', l.lufs !== null && Math.abs(l.lufs - LOUDNESS.target) <= LOUDNESS.tolerance, l.lufs, `${LOUDNESS.target} ±${LOUDNESS.tolerance} LUFS`);
    add('true_peak', l.true_peak_db !== null && l.true_peak_db <= LOUDNESS.truePeakMax, l.true_peak_db, `<= ${LOUDNESS.truePeakMax} dBTP`);
    if (a.sample_rate !== 48000) warnings.push(`audio sample rate ${a.sample_rate} Hz (48000 is usual for shorts)`);
  }
  const kbps = v?.bit_rate ? Math.round(v.bit_rate / 1000) : d.bit_rate ? Math.round(d.bit_rate / 1000) : null;
  const wantKbps = (v?.fps ?? 30) > 30 ? MIN_KBPS[60] : MIN_KBPS[30];
  if (kbps !== null && kbps < wantKbps) warnings.push(`video ${kbps} kb/s (platforms suggest ${wantKbps}+ for this fps; fine for previews)`);
  if (d.seconds && d.seconds > 180) warnings.push(`${Math.round(d.seconds)} s long: YouTube Shorts takes up to 3 minutes, Reels and TikTok differ`);
  const failed = checks.filter((c) => !c.ok).map((c) => c.name);
  out({ ok: failed.length === 0, file: d.file, seconds: d.seconds, failed, checks, warnings }, failed.length === 0 ? 0 : 1);
}

const HELP = 'usage: node shorts.mjs probe <video> | shrink <video> [--out f] [--audio n[,m]] [--start s] [--end s] [--target-bytes n] [--force] | check-render <mp4> [--size WxH] [--fps n]';

async function main() {
  const [cmd, ...rest] = process.argv.slice(2);
  const opts = parseArgs(rest);
  const file = opts._[0];
  if (!cmd || cmd === 'help' || cmd === '--help') out({ ok: true, help: HELP });
  if (!['probe', 'shrink', 'check-render'].includes(cmd)) fail('bad_argument', HELP, 2);
  if (!file) fail('bad_argument', `${cmd} needs a file. ${HELP}`, 2);
  if (!existsSync(file) || !statSync(file).isFile()) fail('not_found', `No file at ${file}.`, 2);
  if (cmd === 'probe') probe(file);
  else if (cmd === 'shrink') await shrink(file, opts);
  else checkRender(file, opts);
}

// run only as a command (tests may import the pure helpers). realpath: plugin caches reach this file through links
const self = realpathSync(fileURLToPath(import.meta.url));
if (process.argv[1] && existsSync(process.argv[1]) && realpathSync(process.argv[1]) === self) main();
