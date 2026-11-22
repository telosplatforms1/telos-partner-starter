<!-- Generated from apiFrontEnd/src/docs. Do not edit; run npm run skills:bundle in apiFrontEnd. -->

# Add files, sessions, and human approval

Use the same Assistant API boundary for uploaded context, durable conversations, and deliberate write approvals.

Source: [/developers/sessions](https://app.telosplatforms.com/developers/sessions).

### Prepare files

Upload a document or image, then use the returned attachment data in a later chat request.

### Restore sessions

Load an owned session to hydrate chat after refresh or retrieve earlier messages with pagination.

### Approve actions

Treat a proposed write action as pending until a real user explicitly approves or rejects it.

## Grant the smallest capability your integration needs

Create separate keys for separate services. Default keys cover user creation and the Assistant API: messages, uploads, and session reads.

| Capability                 | Scope                     | Use it for                                                                                           |
| -------------------------- | ------------------------- | ---------------------------------------------------------------------------------------------------- |
| Create user profiles       | users:write               | Link the stable user ID from your app.                                                               |
| Use the assistant          | assistant:write           | Send messages or streams, prepare attachments, and delete an owned transcript at the user’s request. |
| Read sessions              | assistant:read            | List and restore owned conversations.                                                                |
| Approve actions            | assistant:actions:approve | Approve or reject an assistant-proposed write after consent.                                         |
| Inference API              | inference:write           | Run model turns, image and video jobs, uploads for jobs, and typed decisions.                        |
| Read automation state      | automations:read          | Inspect owned automations, runs, and pending decisions.                                              |
| Manage automations         | automations:write         | Create, schedule, execute, and delete owned production automations.                                  |
| Approve automation actions | automations:approve       | Approve pending runtime actions after user consent.                                                  |
| Run automation evals       | automations:eval          | Mutate only inside a UUID-scoped acceptance run.                                                     |

## Protocol fields and structured output

POST /v1/chat/completions preserves native OpenAI fields and provider extensions, including response\_format, strict function schemas, image\_url parts, metadata, log probabilities, cache controls, and explicit default values. The selected model validates controls when capability evidence is unknown. Cross-protocol calls return unsupported\_capability when a field has no faithful mapping. Request fields cannot override transport credentials, endpoints, or workspace routing. Stored completions, multiple choices, audio output, and server-executed tools are unsupported.

Use a developer key with inference:write. Set API\_URL to the API origin, TELOS\_API\_KEY to your existing key, and MODEL\_ID to a model or router returned by GET /v1/models that supports structured output.

```bash
curl --fail-with-body -X POST "$API_URL/v1/chat/completions" \
  -H "Authorization: Bearer $TELOS_API_KEY" \
  -H "Content-Type: application/json" \
  --data "{\"model\":\"$MODEL_ID\",\"messages\":[{\"role\":\"user\",\"content\":\"Create a short title for today's news briefing.\"}],\"max_completion_tokens\":256,\"response_format\":{\"type\":\"json_schema\",\"json_schema\":{\"name\":\"title\",\"strict\":true,\"schema\":{\"type\":\"object\",\"properties\":{\"title\":{\"type\":\"string\"}},\"required\":[\"title\"],\"additionalProperties\":false}}}}"
```

```json
{
  "id": "chatcmpl-de305d54-75b4-431b-adb2-eb6b9e546014",
  "object": "chat.completion",
  "created": 1792364725,
  "model": "route:orbit",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "{\"title\":\"Today’s News Briefing\"}"
      },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 80,
    "completion_tokens": 12,
    "total_tokens": 92
  }
}
```

The response model echoes the requested model ID; X-Telos-Model contains the readable canonical model ID that answered, not the serving provider binding. Response fields such as logprobs, refusal, reasoning extensions, and usage details are retained on native protocol calls. Custom metadata is attribution, never permission to read another person's memory.

## Personal memory across harnesses

Inference turns skip memory by default. Send memory\_enabled: true in each request that should retrieve saved context or contribute to learning. The key or grant must also permit memory. Your harness keeps conversation history and executes tools. Memory belongs to the authenticated key owner and is shared across that person's keys. Use a separate personal key for each person; attribution fields do not switch memory identity.

X-Telos-Context reports applied, empty, disabled, or degraded. Retrieval failures allow inference to continue with degraded status; available canonical memories can still be included when an optional source fails. X-Telos-Memory reports queued, unchanged, empty, disabled, or degraded. Queued evidence is processed asynchronously in 30-second windows; it is not already learned. Final streaming capture failures appear in server telemetry after headers have been sent.

Choose Telos learning to extract durable context from API conversations, or Harness learning to retrieve Telos context while syncing the curated memories your harness already writes. Connect a harness/profile once in Settings → Context & memory in the macOS app, or use the memory sync CLI. Supported memory files and future changes sync automatically. No content review is needed; an explicit file list can limit the connection. Sync uses zero LLM generation calls, keeps native memory enabled, and is one-way into Telos. Pi and OpenCode require an explicitly selected extension memory source.

Set memory\_learning\_source to harness\_sync on the selected key; it defaults to api. Both modes retrieve context when the key permits memory and the turn opts in. X-Telos-Memory is disabled in Harness learning. Device sync controls are independent. An optional memory\_project\_id binds retrieval to an authorized project plus personal context; omit the binding for personal context only. Pausing a source retains its cloud copy; forgetting suppresses it until explicitly restored.

```bash
curl --fail-with-body -X PATCH "$API_URL/v1/api-keys/$TELOS_KEY_ID" \
  -H "Authorization: Bearer $TELOS_SESSION_TOKEN" \
  -H "Content-Type: application/json" \
  --data '{"memory_enabled":true,"memory_learning_source":"harness_sync"}'
```

```json
{
  "id": "4b41d4bb-42b2-4f3b-8733-07e8ed68c99d",
  "name": "Personal harness",
  "display_prefix": "telos_sk_live_1a2b3c4d",
  "scopes": [
    "inference:write"
  ],
  "memory_enabled": true,
  "memory_learning_source": "harness_sync",
  "created_at": "2026-10-15T12:00:00Z",
  "expires_at": "2027-01-13T12:00:00Z"
}
```

Change Memory in the API key manager, or send this owner-session request. TELOS\_SESSION\_TOKEN is your signed-in Telos session token, not a developer API key. TELOS\_KEY\_ID is the key's UUID. Disabling memory also skips pending evidence for that key and keeps existing memories.

```bash
curl --fail-with-body -X PATCH "$API_URL/v1/api-keys/$TELOS_KEY_ID" \
  -H "Authorization: Bearer $TELOS_SESSION_TOKEN" \
  -H "Content-Type: application/json" \
  --data '{"memory_enabled":false}'
```

```json
{
  "id": "4b41d4bb-42b2-4f3b-8733-07e8ed68c99d",
  "name": "Personal harness",
  "display_prefix": "telos_sk_live_1a2b3c4d",
  "scopes": [
    "inference:write"
  ],
  "memory_enabled": false,
  "memory_learning_source": "api",
  "created_at": "2026-10-15T12:00:00Z",
  "expires_at": "2027-01-13T12:00:00Z"
}
```

## Prepare an attachment before a chat turn

Send multipart form data with the same external\_user\_id you will use for the chat turn. This keeps the durable file handle owned by the intended app user. The response contains extracted content and metadata for the subsequent core chat payload.

```bash
curl "$API_URL/v1/assistant/files" \
  -H "Authorization: Bearer $TELOS_API_KEY" \
  -F "external_user_id=user_123" \
  -F "file=@./project-brief.pdf"
```

Image generation

## Generate and edit images asynchronously

An assistant message can create or edit an image, and the same job service is available directly as an Inference API job. Direct jobs name an exact provider model ID from the catalog and an operation it lists. The feature must be enabled for the workspace before jobs can run.

### Find a model and its operations

Choose providers\[].id from the public catalog, then request its operation schemas with an inference:write key. The response contains parameter schemas, upload input pointers and input limits. Options outside the schema return invalid\_parameters before a job is queued.

```bash
curl --fail-with-body "$API_URL/v1/jobs/operations?model=openai.gpt-image-2.5-sunburst" \
  -H "Authorization: Bearer $TELOS_API_KEY"
```

The complete success response and parameter schemas are available in the [Inference API reference](https://app.telosplatforms.com/developers/reference) under GET /v1/jobs/operations.

### Submit generation

Use `inference:write`, send a new `Idempotency-Key` for each intended job, and poll the returned status URL. Reusing a key with a different request returns 409.

```bash
curl --fail-with-body -X POST "$API_URL/v1/jobs" \
  -H "Authorization: Bearer $TELOS_API_KEY" \
  -H "Idempotency-Key: product-photo-2026-09-24-001" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "openai.gpt-image-2.5-sunburst",
    "operation": "generate",
    "parameters": {
      "prompt": "A clean studio product photo of a blue ceramic travel mug on a pale stone surface.",
      "size": "1024x1024"
    },
    "external_user_id": "user_123"
  }'
```

```bash
{
  "id": "de305d54-75b4-431b-adb2-eb6b9e546014",
  "status": "queued",
  "model": "openai.gpt-image-2.5-sunburst",
  "operation": "generate",
  "created_at": "2026-09-24T15:30:00Z",
  "status_url": "/v1/jobs/de305d54-75b4-431b-adb2-eb6b9e546014?external_user_id=user_123"
}
```

### Poll and download

Poll until `succeeded`, `failed`, or `provider_outcome_unknown`, then download each artifact’s `content_url`. The same external user ID is included in returned links and must be used for every request.

```bash
curl --fail-with-body "$API_URL/v1/jobs/de305d54-75b4-431b-adb2-eb6b9e546014?external_user_id=user_123" \
  -H "Authorization: Bearer $TELOS_API_KEY"

curl --fail-with-body "$API_URL/v1/jobs/de305d54-75b4-431b-adb2-eb6b9e546014/artifacts/sbxinp_abcdef0123456789abcdef0123456789/content?external_user_id=user_123" \
  -H "Authorization: Bearer $TELOS_API_KEY" \
  -o generated.png
```

```bash
{
  "id": "de305d54-75b4-431b-adb2-eb6b9e546014",
  "status": "succeeded",
  "model": "openai.gpt-image-2.5-sunburst",
  "operation": "generate",
  "created_at": "2026-09-24T15:30:00Z",
  "usage": {"prompt_tokens": 35, "completion_tokens": 2304, "total_tokens": 2339, "text_input_tokens": 35, "image_input_tokens": 0, "text_output_tokens": 0, "image_output_tokens": 2304},
  "status_url": "/v1/jobs/de305d54-75b4-431b-adb2-eb6b9e546014?external_user_id=user_123",
  "artifacts": [{"artifact_id": "sbxinp_abcdef0123456789abcdef0123456789", "file_name": "generated-de305d54-75b4-431b-adb2-eb6b9e546014.png", "mime_type": "image/png", "size_bytes": 1482300, "content_url": "/v1/jobs/de305d54-75b4-431b-adb2-eb6b9e546014/artifacts/sbxinp_abcdef0123456789abcdef0123456789/content?external_user_id=user_123"}]
}
```

### Edit an image

Upload a reference with `POST /v1/uploads`, or use a generated artifact’s ID. Bind each handle to an input pointer the operation lists, numbered from `/source_images/0`; each edit creates a new image and preserves the source.

```bash
curl --fail-with-body -X POST "$API_URL/v1/jobs" \
  -H "Authorization: Bearer $TELOS_API_KEY" \
  -H "Idempotency-Key: product-photo-edit-2026-09-24-001" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "openai.gpt-image-2.5-sunburst",
    "operation": "edit",
    "parameters": {"prompt": "Make the background a warm cream color while keeping the mug unchanged."},
    "inputs": {"/source_images/0": "sbxinp_abcdef0123456789abcdef0123456789"},
    "external_user_id": "user_123"
  }'
```

### Use image generation in assistant messages

A normal assistant message can ask Telos to create or edit an image. The key needs `assistant:write`; the response includes job references. Poll those references with `inference:write`.

```bash
curl --fail-with-body -X POST "$API_URL/v1/assistant/messages" \
  -H "Authorization: Bearer $TELOS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "external_user_id": "user_123",
    "surface": "core",
    "payload": {"query": "Create a clean studio product photo of a blue ceramic travel mug.", "stream": false}
  }'
```

```bash
{
  "response": "I started creating the product image. You can check its status and download it when it is ready.",
  "session_id": 123,
  "message_id": 456,
  "image_jobs": [{"id": "de305d54-75b4-431b-adb2-eb6b9e546014", "status": "queued", "model": "gpt-image-2.5-sunburst", "operation": "generate", "status_url": "/v1/jobs/de305d54-75b4-431b-adb2-eb6b9e546014?external_user_id=user_123"}]
}
```

Direct jobs, uploads, polling, and downloads use `inference:write`. Assistant image creation uses `assistant:write`. Keep the same external\_user\_id for uploads, submissions, polling, and downloads. A provider outcome marked unknown is not automatically retried; contact support before submitting a replacement job.

## Restore a session for the intended user

Pass external\_user\_id when loading a core session. Telos resolves it inside the API-key workspace before it loads messages.

```bash
curl "$API_URL/v1/assistant/sessions/123?surface=core&external_user_id=user_123" \
  -H "Authorization: Bearer $TELOS_API_KEY"
```

## Keep write decisions in your product

Show the action name and arguments to a user first. Never approve an action only because the model asked for it.

```bash
curl "$API_URL/v1/assistant/actions/act_abc123/approve" \
  -H "Authorization: Bearer $TELOS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "external_user_id": "user_123",
    "surface": "core",
    "payload": {"session_id": 123}
  }'

# The user declined instead:
#   POST $API_URL/v1/assistant/actions/act_abc123/reject
```

Automation acceptance harness

## Exercise real automation APIs without sending external writes

Give the key both automation scopes and generate a fresh UUID for every harness run. Send that value as`X-Telos-Eval-Run-Id`on every automation request. Telos binds mutations to that namespace and records attempted external actions in run metadata instead of delivering them.

### 1. Verify both scopes

Call the auth check and fail preflight unless automations:read and automations:eval are present.

### 2. Create and execute

Create an eval-bound automation, start it with test\_run=true, then poll or stream the returned run ID.

### 3. Assert and clean up

Check terminal status and recorded\_actions, then delete only resources carrying the same eval\_run\_id.

```bash
EVAL_RUN_ID="$(uuidgen | tr '[:upper:]' '[:lower:]')"

AUTOMATION_ID="$({
  curl --fail-with-body "$API_URL/api/automations" \
    -H "Authorization: Bearer $TELOS_API_KEY" \
    -H "X-Telos-Eval-Run-Id: $EVAL_RUN_ID" \
    -H "Content-Type: application/json" \
    -d "{\"title\":\"Harness smoke $EVAL_RUN_ID\",\"prompt\":\"Fetch the health endpoint.\",\"target_url\":\"$API_URL/health\",\"steps\":[{\"id\":\"step_1\",\"type\":\"python_template\",\"template\":\"fetch_url_text\",\"params\":{\"url\":\"$API_URL/health\",\"timeout_seconds\":15}}],\"engine\":\"python_template\",\"mode\":\"predefined\"}"
} | jq -r --arg eval "$EVAL_RUN_ID" 'select(.eval_run_id == $eval) | .id')"
test -n "$AUTOMATION_ID"

RUN_ID="$({
  curl --fail-with-body -X POST "$API_URL/api/automations/$AUTOMATION_ID/execute?test_run=true" \
    -H "Authorization: Bearer $TELOS_API_KEY" \
    -H "X-Telos-Eval-Run-Id: $EVAL_RUN_ID"
} | jq -r '.run_id')"
test -n "$RUN_ID"
```

### Plan before you persist

Generate steps, refine recorder events, infer a target URL, or parse a schedule without creating an automation. Preview calls still require the eval scope and namespace header.

```bash
curl --fail-with-body "$API_URL/api/automations/generate-steps" \
  -H "Authorization: Bearer $TELOS_API_KEY" \
  -H "X-Telos-Eval-Run-Id: $EVAL_RUN_ID" \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Open the status page and summarize service health.","target_url":"https://status.example.com"}' \
  | jq '.plan'
```

### Observe one run with a deadline

Poll the JSON snapshot in CI, or consume run\_updated, run\_waiting, run\_completed, run\_failed, and run\_stopped SSE events for live progress.

```bash
DEADLINE=$((SECONDS + 120))
STATUS="queued"
while (( SECONDS < DEADLINE )); do
  RUN="$(curl --fail-with-body \
    "$API_URL/api/automations/$AUTOMATION_ID/runs/$RUN_ID" \
    -H "Authorization: Bearer $TELOS_API_KEY" \
    -H "X-Telos-Eval-Run-Id: $EVAL_RUN_ID")"
  STATUS="$(jq -r '.status' <<<"$RUN")"
  case "$STATUS" in success|failed|dead|stopped) break ;; esac
  sleep 2
done
test "$STATUS" = success
```

[Browse automation eval APIs](https://app.telosplatforms.com/developers/reference/automations)[Open OpenAPI JSON](https://app.telosplatforms.com/api/public/openapi/automations.json)

**Approval is a trust boundary.** A key scope allows an endpoint; it does not replace the product’s user-consent check. Make the approval UI clear about what will change, on whose behalf, and where it will be written.
