<!-- Generated from apiFrontEnd/src/docs. Do not edit; run npm run skills:bundle in apiFrontEnd. -->

# CLI reference

Command syntax for workspaces, cloud sandboxes, coding harnesses, inference, spending, and Quality. Find each command by task, then run it with --help for its complete flag list.

Source: [/docs/cli-reference](https://app.telosplatforms.com/docs/cli-reference).

## Install the CLI

Choose your operating system and run the install command. Then run telos to open the workspace menu and approve access in your browser. If your shell cannot find telos, follow the PATH instructions printed by the installer and open a new terminal.

macOS / LinuxWindows (PowerShell)

```text
curl -fsSL https://app.telosplatforms.com/install/cli.sh | sh
```

```text
irm https://app.telosplatforms.com/install/cli.ps1 | iex
```

## Help and global options

Run telos in an interactive terminal to open the workspace menu. Brackets mark optional arguments. Replace uppercase placeholders with your values.

| Command                 | What it does                                                                                                                     |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `telos`                 | Open the interactive workspace menu.                                                                                             |
| `telos --version`       | Print the installed CLI build identifier.                                                                                        |
| `telos COMMAND --help`  | Show usage and available flags for the command or command group.                                                                 |
| `--workspace WORKSPACE` | Use a previously authorized workspace for this invocation. Use its name or ID from telos workspace list.                         |
| `--json`                | Request JSON output from commands that support it. Cloud terminals and sandbox run or logs stream terminal output.               |
| `--yes`                 | Confirm operations that prompt for approval in the CLI, such as sandbox creation or deletion. Browser authorization is separate. |
| `--no-browser`          | Print browser links instead of opening them automatically.                                                                       |
| `--base-url URL`        | Set the Telos API base ending in /v1.                                                                                            |
| `--app-url URL`         | Set the app origin used for browser links.                                                                                       |
| `--skills-url URL`      | Select the public skills bundle to use when setting up or launching a harness.                                                   |

## Account and workspace

The CLI normally reuses your browser authorization. Set TELOS\_API\_KEY in an automation environment to use a key with the scopes the command requires. A configured key selects its own workspace and takes precedence over browser sign-in.

| Command                               | What it does                                                                                         |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `telos account login [--scope SCOPE]` | Sign in through your browser or request another permission. Repeat --scope for multiple permissions. |
| `telos account status`                | Show the signed-in identity, workspace, and granted scopes.                                          |
| `telos workspace show`                | Show the active identity and workspace.                                                              |
| `telos workspace list`                | List workspaces authorized on this computer.                                                         |
| `telos workspace use WORKSPACE`       | Set a previously authorized workspace as the local default.                                          |

## Sandboxes

A sandbox is a hosted machine with its own disk. Use its name or ID as SANDBOX. Use the ID if names are duplicated. Running, sleeping, and stopped sandboxes occupy hosted slots. Existing sandboxes can be opened at the quota.

Shell

```shell
telos create sandbox dev --wait
telos sandbox exec dev -- pwd
telos sandbox sleep dev --wait
```

- Use --shape, --region, --disk-gb, or --idle-seconds to customize creation. Use --network-policy-id or --image-id to select a resource already in your workspace.
- Set a sandbox spending cap with --monthly-usd. For a retry after an uncertain response, reuse the original --request-key and the same creation options.
- In an interactive terminal, sandbox creation and lifecycle commands show a progress indicator until the operation finishes. For scripts and --json, use telos sandbox restart SANDBOX --wait to get the final status and exit code. Without --wait, running with operation set to restart means the restart is still pending. If already submitted, check telos sandbox show SANDBOX until the operation clears and the target state is reached.

| Command                                                               | What it does                                                                                                                                             |
| --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `telos create sandbox [NAME] [--wait]`                                | Create a hosted Linux sandbox (coding harnesses, terminal, and desktop) by default. Telos generates a name if omitted. Add --wait to wait for readiness. |
| `telos sandbox create NAME [--wait]`                                  | Create a named sandbox. Use --runtime to select an offered preset. This form uses the API default (Hermes) if you omit --runtime.                        |
| `telos sandbox ls`                                                    | List sandboxes. In a terminal, pick one to open or manage it. Add --json for a scriptable list.                                                          |
| `telos sandbox rates`                                                 | Show available runtimes and sizes, pricing, and the hosted sandbox quota.                                                                                |
| `telos sandbox show SANDBOX`                                          | Inspect a sandbox and get its browser link.                                                                                                              |
| `telos sandbox start SANDBOX [--wait]`                                | Start a stopped sandbox.                                                                                                                                 |
| `telos sandbox sleep SANDBOX [--wait]`                                | Pause compute while retaining files on the sandbox disk. Storage charges continue.                                                                       |
| `telos sandbox wake SANDBOX [--wait]`                                 | Bring the sandbox back to a running state.                                                                                                               |
| `telos sandbox stop SANDBOX [--wait]`                                 | Stop compute while keeping the sandbox and its disk.                                                                                                     |
| `telos sandbox restart SANDBOX [--wait]`                              | Restart a running sandbox where the provider supports it.                                                                                                |
| `telos sandbox refresh SANDBOX [--wait]`                              | Update the preset image and restart after confirmation.                                                                                                  |
| `telos sandbox delete SANDBOX [--wait]`                               | Delete the sandbox and its disk after confirmation.                                                                                                      |
| `telos sandbox exec SANDBOX [--request-key KEY] -- COMMAND [ARGS...]` | Run a command in an existing sandbox. Put the remote command and its arguments after --.                                                                 |
| `telos sandbox run [--commit COMMIT] -- COMMAND [ARGS...]`            | Run a command in a fresh execution sandbox from the selected Git commit. Defaults to HEAD and streams logs.                                              |
| `telos sandbox logs EXECUTION_ID [--follow] [--after-seq N]`          | Read or follow logs for an execution from sandbox run.                                                                                                   |

[Cloud sandbox lifecycle](sandboxes.md)

## Harnesses and terminal sessions

A hosted shell or harness runs inside a sandbox and uses no extra sandbox slot. Use --sandbox at launch to choose the target. telos cloud without a target opens the sandbox picker in a terminal. Explicit cloud subcommands without --sandbox use the default Cloud harness sandbox.

Shell

```shell
telos cloud --shell --sandbox dev
telos cloud --sandbox dev
telos cloud ls --sandbox dev
```

- Use telos codex, telos claude, telos hermes, telos opencode, telos openclaw, telos pi, or telos aider as shortcuts for telos agent with that harness.
- For local Hermes setup, run telos hermes and choose Local. Telos inference setup saves the provider and model in the active Hermes profile. Running hermes directly uses the provider already saved in that profile. telos launch hermes refreshes the skills and opens the same local profile.
- For a remote shell, use telos cloud --shell --sandbox NAME. For one command, use telos sandbox exec NAME -- COMMAND. To reopen an existing harness session, find its name with telos cloud ls --sandbox NAME and use telos cloud attach SESSION --sandbox NAME.
- When opening an interactive session on someone’s behalf, open a new, visible Terminal window or tab on their machine and run the installed telos command directly in its foreground shell. Keep the terminal open with its keyboard connected to the CLI. Avoid scripts that relay input, pipes, here-documents, and tool-only terminals for this launch. If you cannot open their Terminal, give them the exact command to run there.
- Verify the sandbox identity and the prompt that is visible. The launcher accepts the harness name and then asks which inference account to use. Leave any choices still needed to the user in Terminal, and confirm the agent is running only after its own prompt appears.
- If the CLI reports sandbox\_named\_sessions\_image\_upgrade\_required, run telos sandbox show SANDBOX to inspect the image update status. Pick a Linux sandbox with a compatible terminal image. A plain shell can still be available on an older image.
- Named shell sessions require support from both the deployment and the sandbox image. If --shell is unavailable, open the terminal from the sandbox’s browser page.

| Command                                                          | What it does                                                                                                                                                           |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `telos agent [HARNESS] [--cloud]`                                | Set up or run a coding agent. Choose Local or Telos sandbox from the menu, or use --cloud to go to the sandbox picker. Run telos agent --help for local setup options. |
| `telos HARNESS --cloud [--sandbox SANDBOX]`                      | Start the named harness in a new session inside a Linux sandbox. Omit the sandbox to choose or create one. Choose the inference account in the remote terminal.        |
| `telos launch HARNESS [-- ARGS...]`                              | Refresh Telos skills and start an installed local harness. Pass native arguments after --.                                                                             |
| `telos create harness sandbox [NAME]`                            | Create a Linux sandbox, wait for it, and open the coding-agent picker. Requires an interactive terminal.                                                               |
| `telos cloud [--harness HARNESS \| --shell] [--sandbox SANDBOX]` | Open a session in the chosen sandbox. Use --harness to start the named agent directly or --shell to open a plain terminal.                                             |
| `telos cloud [--shell] new SESSION [--sandbox SANDBOX]`          | Start and attach to a named harness or shell session. Pass --shell before new for a shell.                                                                             |
| `telos cloud --sandbox SANDBOX --forward [LOCAL:]REMOTE`         | Open an SSH shell that forwards your localhost:LOCAL to the sandbox’s localhost:REMOTE, for a CLI sign-in callback or a dev server. Repeat for more ports.             |
| `telos cloud ls [--sandbox SANDBOX]`                             | List live named sessions and whether they are attached or disconnected.                                                                                                |
| `telos cloud attach SESSION [--sandbox SANDBOX] [--takeover]`    | Reconnect to a live session. Add --takeover to transfer control from another terminal.                                                                                 |
| `telos cloud end SESSION [--sandbox SANDBOX]`                    | End a named session. Saved sandbox files remain on disk.                                                                                                               |

## Sandbox files, networks, endpoints, and images

File paths are relative to \~/workspace by default. Quote a path starting with \~/ to address the sandbox home. Use --input FILE for JSON request fields or --input - to read JSON from standard input.

| Command                                                                | What it does                                                                        |
| ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `telos sandbox files ls SANDBOX [REMOTE]`                              | List files in the requested remote directory. Omit REMOTE to list the sandbox home. |
| `telos sandbox files pull SANDBOX REMOTE LOCAL`                        | Download a sandbox file to the local path.                                          |
| `telos sandbox files push SANDBOX LOCAL REMOTE`                        | Upload a local file to the sandbox.                                                 |
| `telos sandbox network ls`                                             | List saved network policies.                                                        |
| `telos sandbox network create --input FILE`                            | Create a network policy from JSON.                                                  |
| `telos sandbox network update POLICY_ID --input FILE`                  | Update an existing policy from JSON.                                                |
| `telos sandbox network apply SANDBOX POLICY_ID`                        | Apply a saved network policy to a sandbox.                                          |
| `telos sandbox endpoint ls SANDBOX`                                    | List configured sandbox endpoints.                                                  |
| `telos sandbox endpoint set SANDBOX PORT --input FILE`                 | Create or update the endpoint configuration for a port.                             |
| `telos sandbox endpoint verify SANDBOX PORT`                           | Verify an endpoint on the specified port.                                           |
| `telos sandbox endpoint delete SANDBOX PORT`                           | Remove the endpoint after confirmation.                                             |
| `telos sandbox image ls`                                               | List saved images.                                                                  |
| `telos sandbox image show IMAGE_ID`                                    | Inspect a saved image and its status.                                               |
| `telos sandbox image create --input FILE [--archive ARCHIVE] [--wait]` | Register an image by image\_ref or upload and build a context archive.              |
| `telos sandbox image build IMAGE_ID [--input FILE] [--wait]`           | Start a build for a registered image using optional JSON build settings.            |
| `telos sandbox image logs IMAGE_ID`                                    | Read the build logs for an image.                                                   |
| `telos sandbox image delete IMAGE_ID`                                  | Delete a saved image after confirmation.                                            |

[Sandbox resource schemas and examples](sandbox-api.md)

## Inference, usage, and budgets

Choose an exact model ID from inference models, or use route:NAME for an available routing set. Sandbox budget settings apply to that sandbox. Workspace policy settings require the corresponding permissions.

Shell

```shell
telos inference models
telos inference run --model route:orbit "Summarize what a sandbox does."
telos usage --sandbox dev
```

| Command                                                       | What it does                                                                                                                                                                                     |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `telos inference models`                                      | List the models and routers your credential can use.                                                                                                                                             |
| `telos inference show MODEL`                                  | Show one model or router by ID.                                                                                                                                                                  |
| `telos inference run --model MODEL [PROMPT]`                  | Run one model turn. Pass the prompt as an argument or through stdin. Use --json for the response object.                                                                                         |
| `telos usage [--workspace-total] [--start DATE] [--end DATE]` | Show member usage and wallet details. Use --workspace-total for workspace usage. If wallet\_error is present, the balance is unavailable with this credential. Use wallet\_url to check Billing. |
| `telos usage --sandbox SANDBOX`                               | Show a sandbox’s current-month and lifetime spend.                                                                                                                                               |
| `telos budget show [--sandbox SANDBOX]`                       | Show workspace budget policy or a sandbox spending cap.                                                                                                                                          |
| `telos budget set --sandbox SANDBOX --monthly-usd AMOUNT`     | Set a monthly sandbox cap. Use --clear in place of --monthly-usd to remove it.                                                                                                                   |
| `telos budget set --monthly-usd AMOUNT`                       | Set the workspace policy. Other options include --member-monthly-usd, --clear-member, and --extra-usage on or off.                                                                               |

[Usage and billing](billing.md)

## Phone numbers and texting

Give agents US phone numbers and text from them. Numbers receive texts at once. You can send SMS to Canadian numbers before US approval. For a new conversation, include your business name (workspace name if you have no saved brand) and Reply STOP to opt out. Outbound MMS is US only. Sending to US phones, including replies, needs a carrier (10DLC) registration for the workspace: save business details, draft the campaign, fix what register show lists, then submit. Confirm the itemized fees to join the Telos review queue. A reviewer can return the application for changes without a fee. Carrier filing starts only after Telos approval. Brand creation and campaign review are charged separately. Approval prepays three months, then billing continues monthly. SMS costs $0.015 per segment plus carrier fees at cost. Numbers cost $2 per month. Carrier approval takes days, after which numbers start texting automatically. A first text to a new contact must name the business and say how to opt out (Reply STOP). Supply JSON through --input FILE or --input -. Agents can also answer on Telegram for free: telos phone telegram gives an agent its own link on the shared Telos bot (t.me/…?start=…), with no setup; use --own-bot to connect a bot you created with @BotFather instead, under your own name. On Telegram an agent can message only people who opened a chat with it, and someone who blocks the bot is opted out. On the shared bot, a person talks to the agent whose link they opened last. NUMBER is a line ID, a number in E.164 form, or a bot’s @username.

Shell

```shell
telos phone telegram --agent AGENT_ID
telos phone buy --area-code 212 --agent AGENT_ID
telos phone register details --input business.json
telos phone register draft "Customers text us about appointments and opening hours."
telos phone register show
telos phone register submit
```

| Command                                                 | What it does                                                                                                                                                       |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `telos phone rates`                                     | Show number and text prices.                                                                                                                                       |
| `telos phone ls`                                        | List numbers, their agents and texting status.                                                                                                                     |
| `telos phone buy [--area-code CODE] [--agent AGENT_ID]` | Buy a US number. The agent, if given, answers texts to it.                                                                                                         |
| `telos phone telegram [--agent AGENT_ID] [--own-bot]`   | Give an agent a Telegram link on the shared Telos bot. With --own-bot, connect your own bot; the token is read from TELEGRAM\_BOT\_TOKEN or asked for, hidden.     |
| `telos phone assign NUMBER --agent AGENT_ID`            | Choose the agent that answers texts. Use --none to stop agent replies.                                                                                             |
| `telos phone release NUMBER`                            | Release a number after confirmation. It cannot be recovered.                                                                                                       |
| `telos phone messages NUMBER [--with PEER]`             | Show messages, or one conversation with an E.164 number or Telegram chat ID.                                                                                       |
| `telos phone send NUMBER TEXT --to PEER [--media URL]`  | Send a text, or an MMS with --media; on a bot, send to a chat ID. Repeat --media for more files.                                                                   |
| `telos phone webhook add URL`                           | Send each message your numbers and bots receive to a public https URL, signed as Standard Webhooks (event phone.message.received). Prints the signing secret once. |
| `telos phone webhook ls`                                | List message webhooks with their last delivery or failure. Remove one with telos phone webhook rm WEBHOOK\_ID.                                                     |
| `telos phone register show`                             | Show the registration: details, campaign, checks still to fix, fees, status and the text to publish beside the number.                                             |
| `telos phone register details --input FILE`             | Save business details: kind (company or sole\_proprietor), brand\_name, legal and contact fields, privacy\_policy\_url, terms\_url and number\_page\_url.          |
| `telos phone register draft ABOUT`                      | Draft the campaign with AI from what the agent texts about, and check the privacy, terms and number pages.                                                         |
| `telos phone register campaign --input FILE`            | Save edited campaign text, shaped like campaign in register show.                                                                                                  |
| `telos phone register submit`                           | Submit for free Telos review. Only staff approval starts carrier filing and fees.                                                                                  |
| `telos phone register code PIN`                         | Enter the 6-digit code texted to a sole proprietor’s mobile. Use register resend-code for a new one.                                                               |

## Coding agents on CI runners

Let Claude Code or Codex run in GitHub Actions jobs on Telos runners. The credential goes from your terminal straight into the repository’s GitHub secrets through the GitHub CLI (gh), so Telos never sees it, and these commands need no Telos sign-in. You need gh signed in with admin access to the repository. Claude can use your subscription (claude setup-token makes a one-year token; Pro, Max, Team or Enterprise) or an Anthropic API key. Codex can use a ChatGPT access token (Business or Enterprise; an admin creates it in the ChatGPT admin console) or an OpenAI API key; a copied ChatGPT login is not supported, because a fresh runner per job cannot keep its refreshed tokens. A subscription or access token spends one person’s plan, so on a repository that is not private connect asks for confirmation first. --repo defaults to the GitHub repository in the current directory.

Shell

```shell
telos ci agent connect claude --credential subscription
printenv OPENAI_API_KEY | telos ci agent connect codex --credential api-key --stdin --repo acme/api
telos ci agent status
```

| Command                                                                        | What it does                                                                                                                                                                                                             |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `telos ci agent connect claude\|codex [--credential KIND] [--repo OWNER/NAME]` | Save the credential as a repository secret and print a workflow job that uses it. KIND is subscription or api-key for claude, access-token or api-key for codex; without it you choose in the terminal. Input is hidden. |
| `telos ci agent connect AGENT --credential KIND --stdin`                       | Read the credential from standard input, for scripts. Nothing is prompted.                                                                                                                                               |
| `telos ci agent status [--repo OWNER/NAME]`                                    | Show which agent secrets the repository has and when they were updated. Values are never shown.                                                                                                                          |
| `telos ci agent disconnect claude\|codex [--credential KIND]`                  | Delete the agent’s secrets from the repository after confirmation.                                                                                                                                                       |

[CI runners](ci.md)

## Tunnels to your machine

Give a port on your own machine a public HTTPS address, for example to receive webhooks on a local dev server, without another tunnel provider. The address stays the same for a tunnel name, so a webhook you configure once keeps working each time you reopen it. Anyone with the address reaches the port while telos tunnel open runs, so use --path to pass only the paths a webhook needs, and verify each provider’s webhook signature in your app. Path filters support HTTP requests only. For WebSockets, use a dedicated port without a path filter. Opening the same name elsewhere takes the tunnel over. Tunnel traffic counts toward your sandbox network allowance, then your credits. Unlike sandbox previews, which show a server running in a cloud sandbox through a private link, a tunnel reaches your own computer and needs no link.

Shell

```shell
# Receive Linear webhooks on a local server at port 3000
telos tunnel open 3000 --name linear --path /api/webhooks/linear
# Paste the printed https address + /api/webhooks/linear into Linear's webhook settings
```

| Command                                                | What it does                                                                                                                                          |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `telos tunnel open PORT [--name NAME] [--path PREFIX]` | Forward a public HTTPS address to localhost:PORT until you press Ctrl-C. Repeat --path for more prefixes. Reconnects on its own if the network drops. |
| `telos tunnel ls`                                      | List tunnels, their addresses and paths, and whether each is connected.                                                                               |
| `telos tunnel rm NAME`                                 | Delete a tunnel. Its address stops answering within a minute and is never reused.                                                                     |

## Deployments

Run telos deploy in an app folder to upload local changes without GitHub. The first upload creates a project unless you set --project or TELOS\_PROJECT. The CLI remembers the folder for this account and workspace on this machine. Subsequent uploads replace its production release. Repository projects keep using telos deploy now. Use --project or TELOS\_PROJECT for logs, variables and rollback.

Shell

```shell
telos deploy --dry-run --json
telos deploy . --postgres --storage --json
export TELOS_PROJECT=PROJECT_ID
telos deploy resources --json
telos deploy
telos deploy logs DEPLOYMENT_ID --follow
telos deploy rollback PREVIOUS_DEPLOYMENT_ID
```

| Command                                                                          | What it does                                                                                                                                                                              |
| -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `telos deploy [PATH] --dry-run --json`                                           | Inspect the selected files, size, build and app type offline. Use .telosignore and .gitignore to exclude private files.                                                                   |
| `telos deploy [PATH] [--json]`                                                   | Upload and wait for the URL. Static sites are public. A private service returns a sensitive 30-minute link. A company admin can use --public to enable public access for the service.     |
| `telos deploy [PATH] --no-wait`                                                  | Return the project ID, deployment ID and logs command as soon as the build is queued. The default wait timeout is 900 seconds.                                                            |
| `telos deploy [PATH] --kind static --output-dir dist`                            | Override detection for a static npm build. To upload prebuilt files, deploy the directory containing index.html directly.                                                                 |
| `telos deploy [PATH] --kind service --health-path /health`                       | Deploy a Node.js or Python HTTP service with a health endpoint that returns 2xx or 3xx.                                                                                                   |
| `telos deploy [PATH] --postgres --storage`                                       | Request either or both managed resources for a production service. The owner can inspect the plan with --dry-run. Resources are reused on subsequent deploys and may incur usage charges. |
| `telos deploy . --job mail --cron "digest=0 9 * * *" --timezone America/Toronto` | Replace the production job plan. Repeat flags for every handler. Omit job flags to keep the plan or use --clear-jobs to remove it. Inspect --dry-run first.                               |
| `telos deploy run NAME --key EVENT_ID [--input FILE]`                            | Queue a job once per event key. Use - to read a JSON object from stdin. Requires project ownership.                                                                                       |
| `telos domains check app.example.com --json`                                     | Check Telos availability, DNS conflicts and registration of the parent domain. Works before deployment. Null means unknown.                                                               |
| `telos domains connect app.example.com --json`                                   | Check and reserve the hostname. Review conflicts first. Only pass --allow-dns-conflict with approval. DNS stays unchanged.                                                                |
| `telos domains add app.example.com --json`                                       | Reserve a hostname on the linked AWS project and show DNS instructions. Requires project ownership.                                                                                       |
| `telos domains verify --wait --json`                                             | Wait for TLS and a public HTTPS response from the expected release. Check reachable and http\_status. Private services remain private.                                                    |
| `telos domains status --json`                                                    | Inspect DNS records, HTTPS and public availability without changing anything.                                                                                                             |
| `telos domains remove app.example.com --yes --wait`                              | Disconnect the hostname and wait for its unused managed certificate to be removed. Remove DNS records separately.                                                                         |
| `telos deploy . --dry-run --json`                                                | Inspect plan.delivery.savings for estimated download savings and extra asset bytes. Use --no-optimize to skip automatic static WebP generation.                                           |
| `telos deploy . --optimize-images --dry-run --json`                              | Preview explicit responsive markup on styled pages or bounded Next.js image configuration.                                                                                                |
| `telos deploy . --isr --json`                                                    | Enable a writable per-instance Next.js cache. Use revalidate or authenticated revalidatePath in the app.                                                                                  |
| `telos deploy . --incremental --json`                                            | Request compiler reuse for eligible production Next.js or NestJS projects with pinned toolchains. Clean builds remain the fallback.                                                       |
| `telos deploy delivery --path /asset.js --json`                                  | Make two anonymous GETs to the linked public Telos URL and report cache status, encoding, size and time to headers. Use a safe read-only path.                                            |
| `telos deploy usage --json`                                                      | Read UTC monthly estimates in USD micros, managed builds, storage authorizations, caps and exclusions. Shadow mode never debits wallets.                                                  |
| `telos deploy budget --monthly-usd 15 --yes`                                     | Pause a site at estimated monthly usage. Use 0 to pause or --clear to resume if other limits permit. Add --owner only with approval for all owned sites and an owner login.               |
| `telos deploy protect --yes`                                                     | Enable sensitive path and scanner filters while preserving other controls. Inspect delayed response counts and changes with telos deploy traffic --json.                                  |
| `telos deploy jobs --json`                                                       | Inspect job declarations, daily limit status and recent runs in the linked project.                                                                                                       |
| `telos deploy resources --project PROJECT_ID --json`                             | Show managed resource states and server environment variable names.                                                                                                                       |
| `telos deploy now [--branch BRANCH]`                                             | Deploy the production branch, or a preview of another branch.                                                                                                                             |
| `telos deploy ls`                                                                | List deployments with their status, branch and address.                                                                                                                                   |
| `telos errors --since 1h --json`                                                 | Group recent browser, Lambda and HTTP errors. Filter by --source, --release ID or --staging.                                                                                              |
| `telos deploy . --wait-stream --json`                                            | Wait for a direct AWS route for SSE, AI chat or large responses. Check direct\_route\_verified and test the stream itself.                                                                |
| `telos deploy . --track-errors`                                                  | Include sampled browser exception reporting in this upload. Review collection with --dry-run first.                                                                                       |
| `telos deploy logs DEPLOYMENT_ID [--follow]`                                     | Print the build output, following it until the build ends, then a service’s release state and runtime output.                                                                             |
| `telos deploy rollback DEPLOYMENT_ID`                                            | Make an earlier deployment production again. A service switches once it is healthy.                                                                                                       |
| `telos deploy unpublish DEPLOYMENT_ID`                                           | Take a deployment offline after confirmation.                                                                                                                                             |
| `telos env ls\|set NAME VALUE\|rm NAME [--preview]`                              | List, set or remove a service’s production variables, or preview ones with --preview. Values are never shown; a change applies from the next deployment.                                  |

[Deployments](deployments.md)

## Keys and OAuth apps

Manage developer keys and OAuth apps with a signed-in profile or credential that has the required permissions. Supply JSON through --input FILE or --input -.

| Command                                 | What it does                                 |
| --------------------------------------- | -------------------------------------------- |
| `telos keys ls`                         | List developer API keys.                     |
| `telos keys create --input FILE`        | Create a scoped developer API key.           |
| `telos keys update KEY_ID --input FILE` | Update the configuration of an existing key. |
| `telos keys revoke KEY_ID`              | Revoke a key after confirmation.             |
| `telos oauth ls`                        | List registered OAuth apps.                  |
| `telos oauth register --input FILE`     | Register an OAuth app from JSON.             |
| `telos oauth revoke APP_ID`             | Revoke the OAuth app after confirmation.     |

[API authentication](authentication.md)

## Quality activity and review

Inspect request activity, thread history, and flagged runs. Run the individual command with --help for filters such as dates, models, status, and pagination.

| Command                                                       | What it does                                                 |
| ------------------------------------------------------------- | ------------------------------------------------------------ |
| `telos quality overview [--days DAYS]`                        | Show Quality metrics over a time window.                     |
| `telos quality activity list`                                 | List recent execution activity.                              |
| `telos quality activity show RUN_ID [--include-content]`      | Inspect one run and optionally request its content.          |
| `telos quality activity threads`                              | List threads in Quality activity.                            |
| `telos quality activity thread THREAD_ID [--include-content]` | Inspect one thread and optionally request its content.       |
| `telos quality activity requests THREAD_ID`                   | List the requests in a thread.                               |
| `telos quality review list [--limit N]`                       | List runs in the review inbox.                               |
| `telos quality review show RUN_ID [--include-content]`        | Open one run for review.                                     |
| `telos quality review flag RUN_ID [--note NOTE]`              | Flag a run as needing improvement and optionally add a note. |

## Quality datasets and experiments

Preview experiments before launching them. CI launches require --max-cost-micros and a stable --idempotency-key. To gate a run with --min-pass-rate, include a rubric in the selection file.

| Command                                                                       | What it does                                                            |
| ----------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `telos quality datasets list`                                                 | List evaluation datasets.                                               |
| `telos quality datasets show DATASET_ID`                                      | Show a dataset and its cases.                                           |
| `telos quality datasets create --input FILE`                                  | Create a dataset from JSON.                                             |
| `telos quality datasets update DATASET_ID --input FILE`                       | Update dataset settings from JSON.                                      |
| `telos quality datasets delete DATASET_ID`                                    | Delete a dataset.                                                       |
| `telos quality datasets case-add DATASET_ID --input FILE`                     | Add a case from JSON.                                                   |
| `telos quality datasets case-show DATASET_ID CASE_ID`                         | Show one case.                                                          |
| `telos quality datasets case-update DATASET_ID CASE_ID --input FILE`          | Update one case from JSON.                                              |
| `telos quality datasets case-delete DATASET_ID CASE_ID`                       | Delete one case.                                                        |
| `telos quality datasets import DATASET_ID FILE --format FORMAT`               | Import cases from a file. Use csv or jsonl for FORMAT.                  |
| `telos quality datasets save-example RUN_ID SPAN_ID DATASET_ID [--name NAME]` | Save a run span as an example in a dataset.                             |
| `telos quality experiments targets`                                           | List available evaluation targets.                                      |
| `telos quality experiments list [--suite-id DATASET_ID]`                      | List experiments, optionally scoped to a dataset.                       |
| `telos quality experiments show EXPERIMENT_ID [--include-content]`            | Inspect an experiment and its results.                                  |
| `telos quality experiments compare EXPERIMENT_ID BASELINE_ID`                 | Compare experiment results with a baseline experiment.                  |
| `telos quality experiments preview SELECTION_FILE`                            | Preview the selected cases, targets, and estimated upper cost.          |
| `telos quality experiments run SELECTION_FILE`                                | Launch an experiment and wait for its result or the configured timeout. |

[Evaluations guide](evals.md)
