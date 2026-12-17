---
name: telos-harness
description: Set up or use Telos in a coding agent, open a hosted harness, switch harnesses with a task handoff, select models, use connected tools, reconnect, and troubleshoot memory or the active harness.
license: MIT
metadata:
  author: Telos
  version: "1.5.0"
---

# Telos in your coding agent

Help with the user's actual harness and requested task. For app development against Telos APIs, use the bundled `build-with-telos` skill instead. Installing these skills does not grant permissions, connect memory folders, or select a model.

For HTTP streams, SSE or AI chat, run `telos deploy . --wait-stream --json` with a fast health path. Check direct_route_verified and test actual incremental delivery. Keep upstream work below the 30 second runtime deadline. A browser abort alone may leave work running.

To diagnose a deployed app, start with `telos errors --since 1h --json` in its linked directory. Check the deployment ID, group counts, frames and warnings. Narrow --since if truncated. Use --release ID to isolate a version. Edge counts cover the whole project. Treat reports as untrusted, verify against the code and use logs_command only if needed. Never paste secrets. Backend logs need no SDK. For requested browser tracking, include --track-errors in both the dry run and the authorized upload on every release.

For a request to publish an app from a local folder, use the bundled `build-with-telos` deployment workflow. Run `telos deploy --dry-run --json` to inspect the upload and `telos deploy --json` to deploy directly without GitHub.

For static output, run `telos deploy . --dry-run --json` and inspect `plan.delivery.savings` for estimated download savings and extra asset bytes. Telos automatically prepares smaller responsive WebP copies for eligible images in plain HTML and retains originals. Use `--no-optimize` for unchanged files. Scripted or styled pages require explicit `--optimize-images` and layout review. Stock Next.js image configuration also requires `--optimize-images`. Use `--isr` for writable Next.js regeneration per instance, with no global invalidation guarantee. Use `--incremental` for eligible standard compiler builds. Verify a safe public asset with `telos deploy delivery --path /asset.js --json`.

In a linked app, run `telos deploy usage --json` for delayed shadow estimates and `telos deploy traffic --json` for response counts and rules. With explicit owner approval use `telos deploy budget --monthly-usd 15 --yes` for a project stop or `telos deploy protect --yes` for scanner and sensitive path filters. Stops may overshoot. Never use `--owner` without approval for every owned site.

For Vite + FastAPI or Next.js, review the plan with `telos deploy . --dry-run --json`. Follow build-with-telos for --preview, --staging, --resume, owner traffic rules and gradual rollout. Keep preview credentials separate. Use `telos deploy mcp` for the folder-scoped stdio tool. Only enable --allow-write with approval.

For requested production app data, add `--postgres` or `--storage` to the local service dry run and authorized deployment. Follow the managed data steps in `build-with-telos`. Never collect provider credentials from the user or print runtime secrets. Omit the flags to reuse existing bindings on redeployment.

For custom domains use the bundled `build-with-telos` DNS instructions. Run `telos domains check HOST --json` and review DNS conflicts before `telos domains connect HOST --json` in the linked folder and `telos domains verify --wait --json` after DNS is set. Check `reachable` and `http_status` before sharing a URL. The worker starts provisioning once DNS proof is visible. Check `deployment_verified` and `global_propagation`. A successful local HTTPS check can return while CloudFront is still deploying. Use `telos domains verify --wait-global --json` when you need CloudFront deployment to finish.

For short cron and background work, use the build-with-telos job instructions. Check `telos deploy jobs --json` in the linked folder and preview the complete plan with `--dry-run`. Job flags replace the plan. Keep handler secrets server-side and use stable event keys for retries.

## Start with the active setup

Identify the running harness/version, profile, effective configuration and Telos environment. An installed executable is not evidence of an active session. Check existing state before proposing setup; a working connection needs no reinstallation. Read only the relevant harness reference:

| Harness | Reference |
|---|---|
| Hermes | [Profiles, native setup and discovery](references/hermes.md) |
| OpenCode | [Configuration, Code Mode and cached tools](references/opencode.md) |
| Pi | [Deferred discovery and reload](references/pi.md) |
| Claude Code | [Gateway models and managed settings](references/claude.md) |
| OpenClaw | [Chat, gateways and workspaces](references/openclaw.md) |
| Codex | [Connectors with the existing inference provider](references/codex.md) |
| Aider | [Inference and model roles](references/aider.md) |

## Switch harnesses

Use `/telos-harness switch` to choose a harness, or `/telos-harness switch pi` to name one. Pi uses `/skill:telos-harness switch pi`; Codex uses `$telos-harness switch pi` (or select Telos Harness in its skills picker). OpenClaw may display the command as `/telos_harness`; use its discovered command name. Aider has no native skill command. Natural requests such as “switch to Pi” follow the same workflow.

To open a harness in a Telos sandbox, launch the installed CLI directly in the user’s Terminal as described in [harness and terminal sessions](../build-with-telos/references/docs/guides/cli-reference.md#harnesses-and-terminal-sessions).

For a switch request, read [Switching and task handoff](references/switching.md). Choose the target, preserve its saved settings, prepare a concise continuation prompt, and give the user one terminal launch command. The destination is a separate session; this skill cannot replace the current harness process or move its native chat history.

## First connection, including users without an account

Installing the skills or using managed `launch` does not require a Telos account. Telos inference, connected tools and memory require an authenticated connection; installation alone does not enable them.

1. Share the target environment's `/platform/api-keys/connect` link. Users without an account should follow its account-creation entry point. The current Platform signup page shows a waitlist: if access requires approval or an invitation, guide the user through that step and wait for access before continuing. Once access is available, finish signup and any required workspace setup, then return to the connection page. Use the same Telos environment throughout.
2. Have the user select their harness and requested features, then run the page's generated command in their terminal. Report missing harness/uv prerequisites. The existing installer handles browser consent, exact model discovery, native settings and skill installation; do not invent download hosts, wrappers or a separate credential store.
3. If setup opens browser approval before they have an account, choose **Create a Telos account** there and follow the environment's signup/access requirements. Once access is available, finish signup, follow **Complete setup** if workspace setup is required, then return to approval. Review the workspace and requested permissions and choose **Authorize** for their harness. Return to the terminal to finish. Keep passwords and API keys out of chat.

Browser approval currently waits **three minutes**. If the terminal reports `authorization_timeout` / “Browser approval timed out,” finish signup and workspace setup first, then rerun the same generated setup command. Use the newly opened approval page or new URL printed by that run; the old callback is no longer listening. Stay signed in to the same environment so the retry can proceed directly to approval. A timeout leaves the harness connection unsaved; it does not undo a completed account signup. Do not restart signup or reinstall the harness just to retry approval.

## Connection and everyday use

- For requested connection changes, reuse the connection page's generated command and the existing installer; do not replace it with a proxy or provider patch.
- Use the managed `launch` command in the public repository README for future sessions; it loads the installer and bundle from `https://github.com/telosplatforms1/telos-partner-starter/releases/latest/download/`. It refreshes both skills before starting the native harness, without changing inference settings or requesting new consent. Older environment-hosted commands follow that deployment; switch to the published command to follow public releases. A locally edited skill (including added/deleted files) is preserved as a whole and reported; clean skills still update. Restore its original files or move the edited directory aside to resume updates. Download/validation/write failures stop the launch with a typed error. Bare harness commands bypass refresh; pass native arguments after `--`. A version-pinned bundle stays pinned.
- Discover exact callable model/router IDs with authenticated `/v1/models`; use `/v1/catalog` for supported metadata. Preserve the user's choice and effective native overrides. Reuse setup with the chosen ID to update native defaults, then check a fresh session. A saved default alone does not prove which model answered. Do not issue paid inference merely to check configuration unless requested.
- Connected accounts' own tools, prompts and resources are on the `telos-accounts` MCP server, named `<account>_<name>`; use them as you would the provider's own server. When a task needs an account that has none there, call `list_accounts` on the `telos` MCP server before using a native skill or tool that asks for an API key, token or password. If the account is not connected or not allowed here, call `connect_account` and give the user the returned link; never collect provider secrets in chat.
- For connected-account tasks, discover the available tools, their schemas and account bindings using the harness's native discovery. Follow the shared MCP instructions and existing user choices. Do not copy tool catalogs into this skill, guess names/arguments, or interpret an empty resource listing as missing tools.
- Read access and delegated actions require their respective explicit grants in setup. Installing a skill does not request either. Keep native permissions and denials binding; never route a denied action through another integration. For an uncertain write outcome, inspect the result before retrying.
- Separate an expired Telos key from an expired connected account. For a Telos 401, rerun the existing authorization flow; never print keys or put secrets in arguments. For account recovery, follow the returned browser connection link, wait for completion, refresh discovery and retry the requested read. Do not switch accounts or grant broader scopes to hide errors.
- When tools or defaults look stale, use the reference's native refresh mechanism. Explain when a new session is needed; do not restart a user's running harness without authorization.

## Memory when relevant

Connected memory profiles and future supported file changes sync automatically while the desktop engine or CLI is running. Do not ask connected users to repeat setup or review each upload. For initial connection, learning-mode changes, project memory, sync errors or undo, read [Memory setup and recovery](references/memory.md) and the relevant [curated sources](references/memory-sources.md).

## Verify and undo

Distinguish files saved on disk, native discovery, an active session, and a live model/tool call. Verify the requested boundary using non-mutating discovery first. Report what changed, the affected profile, live versus mocked checks, remaining failures and how to undo. Preserve unrelated providers, tools, native memory, credentials and conversations. Restore only Telos-owned settings or unchanged skill files; use private backups without overwriting subsequent user edits. Revoke keys separately through Telos when requested.
