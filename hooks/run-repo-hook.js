#!/usr/bin/env node
const { spawnSync } = require('node:child_process');
const path = require('node:path');

function readAll(){ return new Promise(r=>{ let s=''; process.stdin.setEncoding('utf8'); process.stdin.on('data',c=>s+=c); process.stdin.on('end',()=>r(s)); }); }

(async ()=>{
  const raw = await readAll();
  let payload = {};
  try{ payload = raw ? JSON.parse(raw) : {}; }catch{}
  const script = process.argv[2];
  if(!script){ process.exit(0); }
  const roots = Array.isArray(payload.workspace_roots) ? payload.workspace_roots : [];
  const root = roots[0] || process.cwd();
  const target = path.join(root, 'hooks', script);
  const res = spawnSync('node', [target], { input: raw, encoding:'utf8', stdio:['pipe','pipe','pipe'] });
  if (res.stdout) process.stdout.write(res.stdout);
  if (res.stderr) process.stderr.write(res.stderr);
  process.exit(res.status ?? 0);
})();