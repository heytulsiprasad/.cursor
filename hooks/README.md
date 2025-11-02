Repo‑managed Cursor hooks

Files in this folder are invoked by Cursor via a tiny user‑level runner that resolves your current workspace path and executes the corresponding script here. This keeps logic versioned with the repo while still using the documented load point (~/.cursor/hooks.json).

Scripts
- use-pnpm.js — blocks npm|npx|yarn, suggests pnpm equivalent
- notify-macos.js — Notification Center ping on afterAgentResponse/stop
- notify-telegram.js — Telegram ping on afterAgentResponse/stop

Setup (one‑time per machine)
1) Ensure ~/~.cursor/hooks.json includes:
   - beforeShellExecution: node ./hooks/run-repo-hook.js use-pnpm.js
   - afterAgentResponse:   node ./hooks/run-repo-hook.js notify-macos.js (and notify-telegram.js)
   - stop:                 node ./hooks/run-repo-hook.js notify-macos.js (and notify-telegram.js)
2) Set `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID`. Support for legacy `CLAUDE_TELEGRAM_*` variables is removed.
