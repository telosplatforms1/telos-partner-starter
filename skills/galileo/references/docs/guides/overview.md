<!-- Generated from apiFrontEnd/src/docs. Do not edit; run npm run skills:bundle in apiFrontEnd. -->

# What is Telos?

Run your own harness on the Inference API, or let Telos run it for your app users with the Assistant API.

Source: [/docs](https://app.telosplatforms.com/docs).

[Start building](quickstart.md)[Browse features](overview.md#features)

One API, two variants

## Which API should I use?

Both live under /v1 and share developer keys, company routing sets, metering, and billing. Pick by who runs the harness.

You bring the harness

### Inference API

Your app builds the prompt, runs tools, and keeps history. On deployments with per-turn memory control, set memory\_enabled to true to use saved context for that turn. The key or grant must also allow memory. The turn is offered in the Anthropic and OpenAI formats, so existing SDKs work by changing their base URL.

POST /v1/messages (Anthropic) · POST /v1/chat/completions (OpenAI) · POST /v1/responses (OpenAI, Codex) · /v1/jobs · /v1/catalog

[Inference API reference](https://app.telosplatforms.com/developers/reference/inference)

Telos runs the harness

### Assistant API

Send one message for your app user; Telos builds the prompt from the agent, memory, and connected context, runs permitted tools with approvals, and stores the session.

POST /v1/assistant/messages · /v1/assistant/sessions · /v1/assistant/actions · /v1/assistant/files

[Assistant API reference](https://app.telosplatforms.com/developers/reference/assistant)

Why Telos

## Your product owns the experience. Telos runs the AI layer.

### Memory

Preferences, decisions, documents, meetings, and files stay attached to the user, so every turn can build on what Telos already knows.

### Connectors

Connected providers resolve through one authority per user. The model sees the tools that are actually available, with structured auth when they are not.

### Models

Use configured model routing sets and multimodal inputs. Telos prepares text, files, images, audio, and transcripts for capable models.

Feature guides

## Learn by the work you want to do

### Connect

#### [Connected tools](integrations.md)

#### [Companies](companies.md)

### Compute

#### [Cloud sandboxes](sandboxes.md)

Platform operations

## Operate Telos with clear boundaries

Set up identity, understand usage, investigate activity, and keep billing responsibilities explicit.

### [API authentication](authentication.md)

[Authenticate requests to Telos with server-side API keys, scopes, and key rotation.](authentication.md)

### [API usage](api-usage.md)

[Read spend, token, model, and workspace usage metrics and understand what each number means.](api-usage.md)

### [API visibility](visibility.md)

[Inspect recent usage activity and automation runs, then narrow unexpected cost or behavior.](visibility.md)

### [Billing](billing.md)

[Review subscription state, billing access, monthly budgets, and extra-usage preferences.](billing.md)
