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

(async () => {
  const payload = await readJsonFromStdin();
  const stage = payload?.hook_event_name || 'afterAgentResponse';
  const hook_type = stage === 'stop' ? 'Stop' : 'Notification';

  // Try user's Claude notifier first
  try {
    const input = JSON.stringify({ hook_type });
    const r = spawnSync('uv', ['run', '/Users/heytulsiprasad/.claude/hooks/macos_notification.py'], {
      input,
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    if (r.status === 0) return;
  } catch {}

  // Fallback to AppleScript notification
  const title = hook_type === 'Stop' ? 'Cursor: Task' : 'Cursor: Agent';
  const msg = hook_type === 'Stop' ? 'Completed' : 'Update';
  spawnSync('osascript', ['-e', `display notification \"${msg}\" with title \"${title}\" sound name \"Glass\"`], {
    stdio: ['ignore', 'ignore', 'ignore'],
  });
})();

