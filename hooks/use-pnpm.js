#!/usr/bin/env node

const { spawnSync } = require('node:child_process');

function readJsonFromStdin() {
  return new Promise((resolve) => {
    let s = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (c) => (s += c));
    process.stdin.on('end', () => {
      try {
        resolve(s ? JSON.parse(s) : {});
      } catch {
        resolve({});
      }
    });
  });
}

function respond(obj) {
  process.stdout.write(JSON.stringify(obj));
}

function suggest(command) {
  if (!command) return '';
  return command
    .replace(/\bnpm\b/g, 'pnpm')
    .replace(/\bnpx\b/g, 'pnpm dlx')
    .replace(/\byarn\b/g, 'pnpm');
}

(async () => {
  const payload = await readJsonFromStdin();
  const command = (payload?.command || '').trim();
  if (!command) return respond({ permission: 'allow' });

  const needsPnpm = /\b(npm|npx|yarn)\b/.test(command);
  if (!needsPnpm) return respond({ permission: 'allow' });

  // Optional: log via your Claude Python hook if available
  try {
    const input = JSON.stringify({ tool_input: { command } });
    spawnSync('uv', ['run', '/Users/heytulsiprasad/.claude/hooks/use_pnpm.py'], {
      input,
      encoding: 'utf8',
      stdio: ['pipe', 'ignore', 'ignore'],
    });
  } catch {}

  const suggestion = suggest(command);
  respond({
    permission: 'deny',
    user_message: `⚠️ Prefer pnpm. Try: ${suggestion}`,
    agent_message: `Rewrite the command to use pnpm instead of npm/yarn. Suggested: ${suggestion}`,
  });
})().catch(() => respond({ permission: 'allow' }));

