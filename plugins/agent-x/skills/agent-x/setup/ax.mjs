#!/usr/bin/env node
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, appendFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';

const [, , cmd, ...args] = process.argv;
const die = (m, c = 1) => { console.error(m); process.exit(c); };
const readJSON = (f, d = {}) => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch { return d; } };
const writeJSON = (f, o) => { mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, JSON.stringify(o, null, 2)); };
const git = (a) => execFileSync('git', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const home = process.env.HOME;

const cmds = {
  commit(runDir, message, ...paths) {
    if (!runDir || !message || !paths.length) die('usage: ax commit <runDir> "<message>" <path>...');
    const rs = readJSON(join(runDir, 'run-state.json'));
    const base = rs.git?.base; const branch = git(['rev-parse', '--abbrev-ref', 'HEAD']);
    if (base && branch === base) die(`refusing to commit on the base branch ${base}`);
    const bad = paths.filter((p) => /(^|\/)\.env(\.|$)|\.pem$|id_rsa|secrets?\./i.test(p));
    if (bad.length) die(`refusing to commit secret-looking files: ${bad.join(', ')}`);
    const locked = rs.locked_paths ?? [];
    const outside = locked.length ? paths.filter((p) => !locked.some((l) => p === l || p.startsWith(l.replace(/\*+$/, '')))) : [];
    if (outside.length) die(`not in locked_paths: ${outside.join(', ')}`);
    const key = rs.jira?.key; const tk = (message.match(/\[(T-\d+[^\]]*)\]/) ?? [])[1];
    const trailers = [];
    if (key && !/^Refs:/m.test(message)) trailers.push(`Refs: ${key}`);
    const tkt = tk && rs.tickets?.find?.((t) => t.id === tk.split(/\s/)[0]);
    if (tkt?.release_type && !/^Release-Type:/m.test(message)) trailers.push(`Release-Type: ${tkt.release_type}`);
    if (tkt?.release_note && !/^Release-Note:/m.test(message)) trailers.push(`Release-Note: ${tkt.release_note}`);
    execFileSync('git', ['add', '--', ...paths], { stdio: 'inherit' });
    execFileSync('git', ['commit', '-m', message, ...(trailers.length ? ['-m', trailers.join('\n')] : [])], { stdio: 'inherit' });
    const sha = git(['rev-parse', 'HEAD']);
    rs.git = { ...(rs.git ?? {}), commits: [...(rs.git?.commits ?? []), sha] }; writeJSON(join(runDir, 'run-state.json'), rs);
    console.log(sha);
  },
  env(action, runDir) {
    const pm = readFileSync('.agent-x/project.md', 'utf8');
    const get = (k) => (pm.match(new RegExp(`^\\s*[-*]?\\s*${k}\\s*[:=]\\s*(.+)$`, 'mi')) ?? [])[1]?.trim().replace(/^`|`$/g, '');
    const dev = get('dev'), url = get('health') ?? get('dev_url'), compose = get('compose');
    const pidf = join(runDir ?? '.agent-x', 'env', 'pids');
    if (action === 'status' || action === 'up') {
      const up = url ? (() => { try { execFileSync('curl', ['-sf', '-o', '/dev/null', '--max-time', '3', url]); return true; } catch { return false; } })() : false;
      if (action === 'status' || up) { console.log(JSON.stringify({ dev_url: url, up, started: [] })); return; }
      if (!dev) die('project.md has no dev command (Environment section: "dev: <command>")', 3);
      mkdirSync(dirname(pidf), { recursive: true });
      if (compose) execFileSync('docker', ['compose', '-f', compose, 'up', '-d'], { stdio: 'inherit' });
      const p = spawn('bash', ['-c', dev], { detached: true, stdio: ['ignore', 'ignore', 'ignore'] }); p.unref();
      appendFileSync(pidf, `${p.pid}\n`);
      for (let i = 0; i < 60 && url; i++) { try { execFileSync('curl', ['-sf', '-o', '/dev/null', '--max-time', '2', url]); console.log(JSON.stringify({ dev_url: url, up: true, started: ['dev'] })); return; } catch { execFileSync('sleep', ['2']); } }
      die(`dev server not healthy at ${url} after 120s`, 4);
    }
    if (action === 'down') {
      if (existsSync(pidf)) for (const pid of readFileSync(pidf, 'utf8').split('\n').filter(Boolean)) { try { process.kill(-Number(pid)); } catch { try { process.kill(Number(pid)); } catch {} } }
      writeFileSync(pidf, ''); console.log('stopped what agent-x started');
    }
  },
  board(runDir) {
    const tdir = join(runDir, 'tickets'); if (!existsSync(tdir)) die('no tickets/');
    const files = readdirSync(tdir); const field = (t, k) => (t.match(new RegExp(`^\\s*${k}:\\s*(.+)$`, 'mi')) ?? [])[1]?.trim() ?? '';
    const bugs = files.filter((f) => f.startsWith('BUG-')).map((f) => readFileSync(join(tdir, f), 'utf8'));
    const rows = files.filter((f) => f.startsWith('T-')).sort().map((f) => {
      const t = readFileSync(join(tdir, f), 'utf8'); const id = f.split('-').slice(0, 2).join('-');
      const open = bugs.filter((b) => field(b, 'ticket').includes(id) && !/closed|verified|wontfix/.test(field(b, 'status')));
      const tcs = (t.match(/TC-\d+-\d+/g) ?? []).length; const pass = (t.match(/TC-\d+-\d+[^\n]*\bpass\b/gi) ?? []).length;
      return `| ${id} | ${field(t, 'status')} | ${field(t, 'blocked_by') || '-'} | ${field(t, 'band')} | ${open.length} | ${pass}/${tcs} |`;
    });
    const md = `| ticket | status | blocked by | band | open bugs | TCs pass |\n|---|---|---|---|---|---|\n${rows.join('\n')}\n`;
    writeFileSync(join(runDir, 'board.md'), md); console.log(md);
  },
  size(...pairs) {
    const p = Object.fromEntries(pairs.map((x) => x.split('='))); const n = (k) => Number(p[k] ?? 0);
    let s = 0; const sp = n('points'); s += sp >= 13 ? 3 : sp >= 8 ? 2 : sp >= 3 ? 1 : 0;
    const ac = n('acs'); s += ac >= 9 ? 2 : ac >= 4 ? 1 : 0; const inv = n('inventory'); s += inv >= 21 ? 2 : inv >= 6 ? 1 : 0;
    const pk = n('packages'); s += pk >= 3 ? 2 : pk === 2 ? 1 : 0;
    s += n('contract') + 2 * n('risk') + 2 * n('migration') + n('design') + Math.floor(n('open') / 2) + n('unfamiliar') + n('bug') + n('spike');
    const band = s >= 12 ? 'XL' : s >= 8 ? 'L' : s >= 4 ? 'M' : 'S'; console.log(JSON.stringify({ score: s, band }));
  },
  mapping(runDir) {
    const f = join(runDir, 'MAPPING.md'); if (!existsSync(f)) die('no MAPPING.md');
    const rows = readFileSync(f, 'utf8').split('\n').filter((l) => /^\|\s*M-\d+/.test(l)).map((l) => l.split('|').map((c) => c.trim()));
    const by = {}; for (const r of rows) by[r[4]] = (by[r[4]] ?? 0) + 1;
    const noEv = rows.filter((r) => r[4] === 'mapped' && (!r[6] || r[6] === '-' || r[6] === '—')).map((r) => r[1]);
    const noTk = rows.filter((r) => !r[7] || r[7] === '-').map((r) => r[1]);
    const out = { rows: rows.length, by_status: by, pending: by.pending ?? 0, mapped_without_evidence: noEv, without_ticket: noTk };
    console.log(JSON.stringify(out, null, 2));
  },
  cost(runDir, agent, model, effort, band) {
    const u = readJSON(join(home, '.claude/agent-x/usage.json'), null); const now = u?.cost?.total_cost_usd ?? null;
    const f = join(runDir, 'run-state.json'); const rs = readJSON(f); rs.cost ??= [];
    const prev = rs._last_cost_mark ?? null; const delta = now != null && prev != null ? +(now - prev).toFixed(4) : null;
    rs.cost.push({ agent, model, effort, band, dispatches: 1, cost_delta_usd: delta, at: new Date().toISOString() });
    if (now != null) rs._last_cost_mark = now; writeJSON(f, rs); console.log(JSON.stringify({ delta }));
  },
  seal(a, b, c) {
    const fp = (src) => {
      if (src.startsWith('value=')) return { kind: 'manual', value: src.slice(6) };
      if (/^https?:\/\//.test(src)) { try { return { kind: 'url', value: sha(execFileSync('curl', ['-sfL', '--max-time', '20', src])) }; } catch { return { kind: 'url', value: null }; } }
      if (!existsSync(src)) die(`seal source not found: ${src}`);
      return { kind: 'file', value: sha(readFileSync(src)) };
    };
    if (a === '--check') {
      const f = join(b, 'run-state.json'); const rs = readJSON(f); const out = [];
      for (const s of rs.seals ?? []) {
        if (s.kind === 'manual') { out.push({ name: s.name, status: 'manual-recheck', value: s.value }); continue; }
        const now = fp(s.source).value; out.push({ name: s.name, status: now === null ? 'unreachable' : now === s.value ? 'ok' : 'drifted', source: s.source });
      }
      console.log(JSON.stringify(out, null, 2)); if (out.some((o) => o.status === 'drifted')) process.exit(5); return;
    }
    if (!a || !b || !c) die('usage: ax seal <runDir> <name> <path|url|value=<v>>  ·  ax seal --check <runDir>');
    const f = join(a, 'run-state.json'); const rs = readJSON(f); rs.seals = (rs.seals ?? []).filter((s) => s.name !== b);
    const r = fp(c); rs.seals.push({ name: b, source: c, ...r, at: new Date().toISOString() }); writeJSON(f, rs);
    console.log(JSON.stringify({ name: b, ...r }));
  },
  checks(runDir) {
    const rs = readJSON(join(runDir, 'run-state.json')); const rows = rs.checks ?? [];
    const bad = rows.filter((r) => !(r.status === 'run' && r.evidence) && !(r.status === 'waived' && r.waived_by && r.reason));
    const md = rows.map((r) => `| ${r.name} | ${r.status} | ${r.result ?? ''} | ${r.evidence ?? r.reason ?? r.missing ?? ''} |`).join('\n');
    console.log(`| check | status | result | evidence / reason |\n|---|---|---|---|\n${md}`);
    if (bad.length) { console.error(`not cleared (need run+evidence or a human waiver): ${bad.map((r) => r.name).join(', ')}`); process.exit(6); }
  },
  status(runDir, ...note) {
    const rs = readJSON(join(runDir, 'run-state.json')); const f = '.agent-x/STATUS.md'; const cl = '.agent-x/STATUS_CHANGELOG.md';
    const head = '| run | title | kind(s) | phase | issue | branch | PR | release type | notes |\n|---|---|---|---|---|---|---|---|---|';
    let t = existsSync(f) ? readFileSync(f, 'utf8') : `# agent-x status\n\n${head}\n\nLast updated:\n`;
    const kinds = [...new Set((rs.profiles ?? []).map((p) => p.kind ?? p.profile ?? p).flat())].join(', ');
    const row = `| ${rs.id} | ${rs.task ?? rs.slug} | ${kinds} | ${rs.phase} | ${rs.jira?.key ?? '-'} | ${rs.git?.branch ?? '-'} | ${rs.git?.pr_url ?? '-'} | ${rs.release_type ?? '-'} | ${note.join(' ') || '-'} |`;
    const lines = t.split('\n'); const i = lines.findIndex((l) => l.startsWith(`| ${rs.id} |`));
    if (i >= 0) lines[i] = row; else { const h = lines.findIndex((l) => l.startsWith('|---')); lines.splice(h + 1, 0, row); }
    t = lines.join('\n'); const ev = `- ${new Date().toISOString().slice(0, 10)} — ${rs.id} → ${rs.phase}${note.length ? `: ${note.join(' ')}` : ''}`;
    const [body, lu = ''] = t.split(/\nLast updated:\n/); const events = [ev, ...lu.split('\n').filter((l) => l.startsWith('- '))];
    if (events.length > 2) { const old = events.slice(2).map((e) => `## ${e.slice(2)}`).join('\n'); const prev = existsSync(cl) ? readFileSync(cl, 'utf8').replace(/^# .*\n+/, '') : ''; writeFileSync(cl, `# agent-x status changelog\n\n${old}\n${prev}`); }
    mkdirSync('.agent-x', { recursive: true }); writeFileSync(f, `${body}\nLast updated:\n${events.slice(0, 2).join('\n')}\n`); console.log(row);
  },
  lease(runDir, ...pairs) {
    const want = Object.fromEntries(pairs.map((x) => x.split('='))); const root = '.agent-x/runs'; const clash = [];
    if (existsSync(root)) for (const d of readdirSync(root)) {
      const other = join(root, d); if (other === runDir.replace(/\/$/, '') || ['Done', 'Reverted', 'Descoped', 'Released'].includes(readJSON(join(other, 'run-state.json')).phase)) continue;
      const l = readJSON(join(other, 'env', 'lease.json')); for (const [k, v] of Object.entries(want)) if (l[k] && String(l[k]) === String(v)) clash.push(`${k}=${v} held by ${d}`);
    }
    if (clash.length) die(`lease conflict: ${clash.join('; ')}`, 7);
    const lf = join(runDir, 'env', 'lease.json'); writeJSON(lf, { ...readJSON(lf), ...want }); console.log(JSON.stringify(readJSON(lf)));
  },
  train(action, base, integration) {
    if (action !== 'candidates' || !base || !integration) die('usage: ax train candidates <release-base-ref> <integration-ref>');
    const keysIn = (range) => { const out = {}; for (const c of git(['log', '--format=%H%x1f%s%x1f%b%x1e', range]).split('\x1e').filter((x) => x.trim())) {
      const [h, s, b] = c.trim().split('\x1f'); for (const k of (b ?? '').match(/^Refs:\s*(.+)$/gim) ?? []) { const key = k.replace(/^Refs:\s*/i, '').trim(); (out[key] ??= { commits: [], ships_with: [] }).commits.push(`${h.slice(0, 10)} ${s}`);
        for (const w of (b ?? '').match(/^Ships-with:\s*(.+)$/gim) ?? []) out[key].ships_with.push(...w.replace(/^Ships-with:\s*/i, '').split(/[,\s]+/).filter(Boolean)); } } return out; };
    const shipped = keysIn(base); const pending = keysIn(`${base}..${integration}`);
    for (const k of Object.keys(shipped)) delete pending[k];
    console.log(JSON.stringify(pending, null, 2));
  },
};
const sha = (buf) => createHash('sha256').update(buf).digest('hex');
if (!cmds[cmd]) die('usage: ax <commit|env|board|size|mapping|cost|seal|checks|status|lease|train> ...  (see references/token-budget.md)', 2);
cmds[cmd](...args);
