#!/usr/bin/env node
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const allow = () => { process.stdout.write('{}'); process.exit(0); };
const block = (why) => { process.stderr.write(`agent-x guard: ${why}\n`); process.exit(2); };
if (process.env.AGENTX_GUARD === '0') allow();
let input = {};
try { input = JSON.parse(readFileSync(0, 'utf8') || '{}'); } catch { allow(); }
const c = input.tool_input?.command ?? '';
if (!c) allow();
let pm = '';
try { if (existsSync('.agent-x/project.md')) pm = readFileSync('.agent-x/project.md', 'utf8'); } catch {}
if (/^\s*Guard:\s*off/mi.test(pm)) allow();
const protectedLine = (pm.match(/^\s*[-*]?\s*Protected(?: branches)?\s*[:=]\s*(.+)$/mi) ?? [])[1];
const protectedRe = new RegExp(`^(${(protectedLine ?? 'main, master, develop, production, release/*, hotfix/*')
  .split(/[,\s]+/).filter(Boolean).map((b) => b.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')).join('|')})$`);
const branch = () => { try { return execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return ''; } };

for (const seg of c.split(/&&|\|\||;|\n/).map((s) => s.trim())) {
  if (/^git\s+stash(\s|$)(?!\s*(list|show))/.test(seg)) block('git stash is blocked: parallel sessions and agents lose work. Commit to a work branch or use a worktree.');
  if (/^git\s+push\b.*(\s--force(?!-with-lease)\b|\s-f\b)/.test(seg)) block('force-push is blocked.');
  if (/^git\s+(commit|push|merge|rebase)\b.*\s--no-verify\b/.test(seg) || /^git\s+commit\b.*\s-n\b/.test(seg)) block('--no-verify is blocked: fix the hook failure instead.');
  if (/^git\s+reset\s+--hard\b/.test(seg) || /^git\s+clean\s+-[a-z]*f/.test(seg)) block('destructive reset/clean is blocked for agents; ask the human.');
  if (/^git\s+commit\b/.test(seg)) { const b = branch(); if (b && protectedRe.test(b)) block(`commit on protected branch "${b}" is blocked: create a work branch.`); }
  if (/^git\s+push\b/.test(seg)) {
    const pos = seg.split(/\s+/).slice(2).filter((a) => !a.startsWith('-'));
    const refs = pos.length >= 2 ? pos.slice(1).map((r) => r.replace(/^\+/, '').split(':').pop()) : [branch()];
    for (const r of refs) { const t = (r ?? '').replace(/^refs\/heads\//, ''); if (t && t !== 'HEAD' && protectedRe.test(t)) block(`direct push to protected branch "${t}" is blocked: open a PR.`); if (t === 'HEAD' && protectedRe.test(branch())) block(`direct push to protected branch "${branch()}" is blocked: open a PR.`); }
  }
  if (/^(cat|less|more|head|tail|bat|grep|rg|sed|awk|strings|xxd|base64)\b/.test(seg) && /(^|[\s/'"])(\.env(\.[\w-]+)?|[\w-]*\.pem|id_rsa|id_ed25519|[\w.-]*\.p12|[\w.-]*\.keystore|credentials\.json|service-account[\w.-]*\.json)(\s|$|['"])/.test(seg) && !/\.env\.(example|sample|template)\b/.test(seg)) block('reading secret files is blocked; refer to variables by name.');
}
allow();
