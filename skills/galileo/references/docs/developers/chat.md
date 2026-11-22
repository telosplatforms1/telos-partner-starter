<!-- Generated from apiFrontEnd/src/docs. Do not edit; run npm run skills:bundle in apiFrontEnd. -->

# Create conversations that grow with your product

Create or link a user, then call the Assistant API for each AI turn with external_user_id.

Source: [/developers/chat](https://app.telosplatforms.com/developers/chat).

## The chat endpoint

Use `POST /v1/assistant/messages` for each AI turn. The default surface is `core`.

```bash
curl "$API_URL/v1/assistant/messages" \
  -H "Authorization: Bearer $TELOS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "external_user_id": "user_123",
    "surface": "core",
    "payload": {
      "query": "Draft a concise project update",
      "stream": false,
      "routing_set_id": "speed",
      "routing_profile_id": "speed.everyday_chat"
    }
  }'
```

## Use installed skills in chat

Requires assistant:write. Install the skill for user\_123 first, then replace the illustrative reference below with the full returned skill\_ref. Send up to five references in payload.skills and keep external\_user\_id the same as the installation request. Repeat payload.skills on later turns that need explicit selection, even when reusing session\_id. skill\_usage is a per-turn receipt: loaded confirms instructions entered chat context; skipped means the answer continued without that skill. It never proves model compliance or sandbox execution.

Use skills:read and skills:write to provision the user’s skills from your backend. The chat request itself requires assistant:write. Select only bindings that report chat\_eligible. For explicit-only selection, turn auto\_invoke off in the skill’s preferences; leaving a skill out of payload.skills does not disable automatic discovery. Read skill\_usage in the response or SSE done event: skipped means the turn continued without that skill, while loaded means its instructions entered chat context.

### cURL

```curl
curl --fail-with-body -X POST 'https://app.telosplatforms.com/v1/assistant/messages' -H "Authorization: Bearer $TELOS_API_KEY" -H "Content-Type: application/json" -d '{
  "external_user_id": "user_123",
  "surface": "core",
  "payload": {
    "query": "Use the selected skill to explain React performance practices.",
    "stream": false,
    "routing_set_id": "speed",
    "routing_profile_id": "speed.everyday_chat",
    "reasoning_effort": "xhigh",
    "use_tools": true,
    "tool_mode": "auto",
    "skills": [
      {
        "skill_id": "react-best-practices",
        "source": "vercel-labs/agent-skills",
        "name": "react-best-practices",
        "dashboard_skill_id": "c35d0767-a1ab-49f8-9803-dd17e09029f9",
        "kind": "skills_sh"
      }
    ]
  }
}'
```

### 200 response

```text
{
  "response": "Using the selected skill: avoid request waterfalls, reduce unnecessary renders, and measure changes with the profiler.",
  "session_id": 123,
  "message_id": 456,
  "model_used": "gpt-5.4",
  "model_routing": {
    "id": "2ce51ec7-e26f-4bf7-b589-46c2d91f0b0b",
    "policy_revision": 4,
    "set_id": "speed",
    "profile_id": "speed.everyday_chat",
    "candidate_id": "openai.gpt-5.4",
    "binding": {
      "provider": "openai",
      "model": "gpt-5.4"
    },
    "reasoning_effort": "high",
    "requested_reasoning_effort": "xhigh",
    "initial_reasoning_effort": "high",
    "effort_substitution_reason": "unsupported_effort_midpoint",
    "effort_corrections": [],
    "requirements": {
      "input_modalities": [
        "text"
      ],
      "supported_parameters": [],
      "input_tokens": 1200,
      "output_tokens": 800,
      "structured_output": false
    },
    "candidate_exclusions": [
      {
        "binding": "anthropic.claude-haiku-5-5",
        "reasons": [
          "evaluation_only"
        ]
      }
    ]
  },
  "thought_ms": 842,
  "ui_widgets": [],
  "citations": [],
  "skill_usage": {
    "loaded": [
      {
        "binding_id": "c35d0767-a1ab-49f8-9803-dd17e09029f9",
        "name": "react-best-practices",
        "revision": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
        "digest": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
        "reason": "explicit"
      }
    ],
    "skipped": []
  }
}
```

[Install and manage skills for your app users](https://app.telosplatforms.com/docs/skills#api-setup)

## Call a decision endpoint

Use POST /v1/decisions with inference:write to ask named yes/no, choice, or score questions. Pick endpoint\_id from GET /v1/catalog?endpoint\_type=decisions. Decision endpoints have their own prices and input limits. Telos manages its internal router. Calling a decision endpoint through this API does not change your workspace routing. The retired /v1/evaluations endpoint has been removed.

```bash
curl --fail-with-body -X POST "$API_URL/v1/decisions"   -H "Authorization: Bearer $TELOS_API_KEY"   -H "Content-Type: application/json"   -d '{"endpoint_id":"typesafe.jev-1-13-0","state":"I was charged twice.","questions":{"team":{"type":"choice","instructions":"Which team should handle this ticket?","criteria":{"billing":"Payments and invoices","support":"Technical problems"}}}}'
```

```bash
{
  "endpoint_id": "typesafe.jev-1-13-0",
  "catalog_model": "typesafe/jev-1.13.0",
  "provider": "typesafe",
  "model": "jev-1.13.0",
  "answers": {"team": {"type": "choice", "choice": "billing", "confidence": 0.94, "probabilities": {"billing": 0.97, "support": 0.03}}},
  "usage": {"input_tokens": 60, "output_tokens": 20}
}
```

Numbers vary by input. A response may contain a refusal for an individual question; other answers remain usable. request\_id is included when supplied by the provider. Unsupported inputs and question limits return typed errors rather than switching models.

## Company model routing

Configure routing sets and their use-case roles in company Admin settings. Each role controls candidate models, supported reasoning efforts, and a balanced, cost-first, or quality-first preference. Profile IDs belong to your workspace; copy enabled IDs from its configuration. Set routing\_set\_id to choose Best, Speed, or Cost, then omit routing\_profile\_id for automatic use-case selection within that set. An omitted set uses the explicit profile’s set or the configured company default. Empty sets return routing\_set\_unconfigured; a missing set and default return routing\_set\_required. The former provider, model, and model\_key request fields return a retired\_model\_selection validation error.

```bash
curl --fail-with-body -X POST "$API_URL/v1/assistant/messages" \
  -H "Authorization: Bearer $TELOS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"external_user_id":"user_123","surface":"core","payload":{"query":"Plan a cache invalidation strategy.","stream":false,"routing_set_id":"zenith","routing_profile_id":"zenith.coding_planning"}}'
```

The response reports model\_routing with the decision ID, policy revision, selected set and profile, provider binding, and reasoning effort. Internal transport contracts, credential origins and evaluator evidence remain server-side. Existing response fields accompany this metadata.

```json
{
  "response": "Use explicit invalidation when writes change the cached entity.",
  "session_id": 123,
  "model_used": "gpt-5.4",
  "model_routing": {
    "id": "a05b2baf-bca4-4ef2-9757-470d314b3c29",
    "policy_revision": 4,
    "set_id": "zenith",
    "profile_id": "zenith.coding_planning",
    "candidate_id": "openai.gpt-5.4",
    "binding": {
      "provider": "openai",
      "model": "gpt-5.4"
    },
    "reasoning_effort": "high"
  }
}
```

The model shown is an example configured catalog binding; your workspace controls the actual selection. To run one model instead of a router, send manual\_selection with model\_id and, optionally, provider and reasoning\_effort. Models your workspace turned off are unavailable. Unavailable models, unsupported efforts, and invalid decision responses return typed errors without substituting models.

## How selection is resolved

```bash
1. Authenticate the caller and resolve the workspace-owned user
2. Read the company's versioned routing policy
3. Resolve routing_set_id, the explicit profile’s set, or the company default
4. Honor an explicit role in that set, or let the workspace decision model select a use case
5. Filter candidates by credentials, capabilities, input modalities, and context constraints
6. Select an allowed model/effort pair and persist its immutable binding
7. Use the binding for planning, generation, tool calls, and durable continuation
```

## Policy and continuation behavior

The selected profile and your workspace’s turned-off models are hard boundaries. Company policy edits affect new turns. Tool-loop continuations retain their saved decision; they do not select again from the edited policy. Credential revocation still blocks execution. Cost preferences guide selection and do not impose a hard spending cap.

## Stream progressive output with SSE

Set `payload.stream` to true to receive`text/event-stream`. Telos reports the active stream protocol in the `x-telos-chat-stream` response header, which is always `v2`. Append each`text_delta` once.

```typescript
const TELOS_URL = "https://app.telosplatforms.com";
const TELOS_API_KEY = process.env.TELOS_API_KEY;
if (!TELOS_API_KEY) throw new Error("Set TELOS_API_KEY on your server");

const response = await fetch(`${TELOS_URL}/v1/assistant/messages`, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${TELOS_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    external_user_id: "user_123",
    surface: "core",
    payload: { query: "Draft a concise project update.", stream: true, routing_set_id: "speed", routing_profile_id: "speed.everyday_chat" },
  }),
});
if (!response.ok) throw new Error(await response.text());

if (response.headers.get("x-telos-chat-stream") !== "v2") {
  throw new Error("Telos returned an unsupported stream protocol");
}
if (!response.body) throw new Error("Telos returned no response body");

async function readReply(body: ReadableStream<Uint8Array>) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let assistantText = "";

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) throw new Error("Stream ended before done; the reply is incomplete");
      buffer = (buffer + decoder.decode(value, { stream: true })).replaceAll("\r\n", "\n");
      const frames = buffer.split("\n\n");
      buffer = frames.pop() ?? "";

      for (const frame of frames) {
        const data = frame.split("\n")
          .filter((line) => line.startsWith("data:"))
          .map((line) => line.slice(5).trimStart()).join("\n");
        if (!data) continue; // Ignore SSE comments and keepalives.
        const event = JSON.parse(data);
        if (event.type === "error") {
          throw new Error(event.error?.message ?? event.error?.code ?? "stream_failed");
        }
        if (event.type === "text_delta") {
          assistantText += String(event.delta ?? "");
          // Update your UI with assistantText here.
        }
        if (event.type === "done") {
          // Use the final response once; do not append it to the deltas.
          return event;
        }
      }
    }
  } finally {
    try { await reader.cancel(); } finally { reader.releaseLock(); }
  }
}

const reply = await readReply(response.body);
console.log(reply.response);
// Save reply.session_id for the next message.
```

Treat an error event or a connection ending before done as a failed turn. If you display progressive text, mark it incomplete and clear the loading state when an error is caught. A closed connection does not prove that no work ran; do not automatically resend a message or approve an action again.

### text\_delta

Append each V2 delta exactly once.

### done

The terminal event. Persist the final response and clear the loading state.

## Ready for files, sessions, and approvals?

Those capabilities use the same workspace and external-user boundary as chat.

[Explore sessions, files, and approvals](sessions.md)
