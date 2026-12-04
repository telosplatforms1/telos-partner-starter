<!-- Generated from apiFrontEnd/src/docs. Do not edit; run npm run skills:bundle in apiFrontEnd. -->

# Cloud sandboxes

Run code in an isolated cloud workspace, keep files between runs, and return to an earlier checkpoint. Availability depends on your Telos deployment and workspace policy.

Source: [/docs/sandboxes](https://app.telosplatforms.com/docs/sandboxes).

## Use a sandbox in chat

Ask Telos to run a calculation, process a file, or test code. When sandbox compute is available and the assistant uses it, commands run in the conversation’s workspace. Open Terminal or Checkpoints from the conversation header when those controls are available.

- A runtime can stop between commands. Telos saves workspace files in checkpoints so a later runtime can pick up the work. Running processes and in-memory state end when the runtime is replaced.
- Use checkpoints to name a revision, restore earlier files, or copy a revision into another empty workspace you own. Restoring earlier files creates a new revision and stops processes in the previous runtime.
- Review generated files before sharing them. Save files you need long term outside the sandbox because workspace retention is deployment-specific.

## Network access and previews

Workspace admins control allowed and blocked hosts, public downloads, sandbox size, and the image from the Sandbox settings. Commands and terminals follow the workspace’s network policy and run without connected-account credentials.

- When preview routing is enabled, a background command can expose a supported port through a temporary preview URL. Share preview and terminal links only with their intended recipients and expect them to expire.
- Check the workspace request log for allowed or refused network requests. Use another approved source if a dependency download is blocked.

## Host a persistent sandbox

On deployments with hosting enabled, create a workspace for Hermes, Linux, Android, or a custom image. Configure idle sleep to reduce compute spend while keeping disk. Hosted compute and disk draw from the Telos credit wallet.

- Start with Hermes or prepare a custom image during setup.
- Workspace admins can publish application ports and verify a custom hostname. Management ports stay private.
- A new sandbox has open internet access unless your company’s sandbox policy requires managed access or blocks hosts. To cut off an open sandbox, use Block internet in its network settings.

## Open a terminal, desktop, or browser

Open a hosted sandbox in Platform → Sandbox hosting. The buttons shown depend on the sandbox’s image.

- Terminal opens a shell in a new Telos tab while the sandbox is running or asleep. Each press opens a separate shell. If the connection drops, the tab reconnects to the same shell; if your Telos session ends, sign in again to reconnect.
- On a running Linux sandbox, Desktop shows the full desktop and Browser shows Firefox alone. Both open through private links, because neither screen has a password. Links that programs in the sandbox open, such as the Telos CLI’s sign-in page, appear as tabs in Browser.

## Use the Telos CLI in a sandbox

Linux sandboxes include the Telos CLI as telos. When the sandbox can reach Telos, a new terminal says so.

- Run telos account login. The CLI prints a link: open it in your own browser or in Browser, approve the connection, and paste the code Telos shows back into the terminal. The code works once, for 5 minutes, and only for the run that asked for it. Never share it, and approve only a sign-in you started yourself.
- The CLI signs in by code whenever your browser runs on another machine, such as Linux without a display or an SSH session. Set TELOS\_CLI\_SIGN\_IN to code or callback to choose the method yourself.
- In a coding harness sandbox, the terminal shows the launcher command. Choose a harness, then Telos models or your own account. With your own account, the harness runs without the Telos profile or key: sign in to its provider and allow that provider in the sandbox network.

[CLI command reference](cli-reference.md#cloud-sessions)

## Build with cloud sandboxes

Use the API to create a workspace, run commands, download outputs, or manage a hosted sandbox from your application.

[Cloud Sandboxes API guide](sandbox-api.md)
