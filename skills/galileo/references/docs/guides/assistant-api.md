<!-- Generated from apiFrontEnd/src/docs. Do not edit; run npm run skills:bundle in apiFrontEnd. -->

# Assistant API

Give each of your app users an assistant with their own memory, sessions, and connected tools. You send one message; Telos runs the harness.

Source: [/docs/assistant-api](https://app.telosplatforms.com/docs/assistant-api).

## When to use the Assistant API

Use the Assistant API when you want Telos to run the harness: the code that builds the prompt, runs tools, and keeps history. Use the Inference API when your own agent loop already does that and you only need model turns.

- You are building a chat or assistant experience for your own users, not only for yourself.
- Each user should get their own memory, saved sessions, files, and connected tools.
- Writes to connected tools should pause for the user’s approval in your interface.
- You want company routing sets to choose the model per turn without managing prompts or tool loops.

| Endpoint                                        | What it does                                       | Permission                |
| ----------------------------------------------- | -------------------------------------------------- | ------------------------- |
| POST /api/users                                 | Create or update an app user by external\_user\_id | users:write               |
| POST /v1/assistant/messages                     | Send a message; JSON reply or SSE stream           | assistant:write           |
| POST /v1/assistant/files                        | Upload a file to attach to a later message         | assistant:write           |
| POST /v1/assistant/actions/{action\_id}/approve | Approve a pending write action and resume the turn | assistant:actions:approve |
| POST /v1/assistant/actions/{action\_id}/reject  | Decline a pending write action                     | assistant:actions:approve |
| GET /v1/assistant/sessions                      | List a user’s sessions                             | assistant:read            |
| GET /v1/assistant/sessions/{session\_id}        | Load a session’s messages                          | assistant:read            |
| DELETE /v1/assistant/sessions/{session\_id}     | Delete a session and its transcript                | assistant:write           |

[Set up your key and first user](quickstart.md#create-user)[Assistant API reference](https://app.telosplatforms.com/developers/reference/assistant)[Compare with the Inference API](inference-api.md)

## What Telos handles

Send the latest message and a session ID; Telos manages the conversation behind the scenes, so your application can focus on a simple chat interface.

- History: Telos saves the conversation and loads relevant history for each turn. You do not need to resend a messages array.
- Session state: Reuse session\_id with the same external\_user\_id to pick up a conversation across requests. Omit session\_id to start a new conversation.
- Memory and context: Telos adds relevant user memory, project context, and connected information according to the request, configuration, and permissions.
- System instructions: Telos builds the model’s instructions from the selected agent and platform rules.
- Model routing: Your company configures sets, use-case profiles, and approved model and reasoning choices. Jev selects within that policy for each new turn.
- Skills: Attach an installed skill for the current app user to add its verified instructions to a turn. Active automatic skills can also be offered to the model when available.
- Tools: When enabled and available, Telos handles tool calls, runs permitted actions, and feeds results back into the conversation. Actions that require approval are returned for your application to present to the user.

Note: Your app keeps control of the experience

Your backend authenticates the user and sends the request. Your interface displays replies and any approval prompts. Keep the returned session ID so the next message continues the same conversation.

[Sessions, tools, and approvals](../developers/sessions.md)

## Disable managed features for one turn

For surface core, put managed alongside surface and payload. Each omitted switch defaults to true within workspace policy and the user’s consent. Set the switches you want to disable to false. Use exact switch names and JSON booleans inside managed. Settings apply to this turn and its approval replies.

cURL

```curl
curl "https://app.telosplatforms.com/v1/assistant/messages" \
  -H "Authorization: Bearer $TELOS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "external_user_id": "user_123",
    "surface": "core",
    "managed": {"research": false, "delegation": false, "sandbox": false},
    "payload": {"query": "What is the capital of France?", "routing_set_id": "speed", "routing_profile_id": "speed.everyday_chat", "reasoning_effort": "xhigh", "stream": false}
  }'
```

- Telos ignores harmless extra fields such as trace\_id. A misplaced opt-out such as payload.sandbox set to false returns HTTP 422 and points to managed.sandbox. The API also catches common typing slips such as sandbx and sandobx in misplaced opt-outs.
- Ignored fields include misspelled ones. Core payload fields use snake\_case: session\_id continues a conversation; sessionId is ignored and starts a new one. An identity field the API would ignore, such as externalUserId, returns HTTP 422 so a request cannot run as the wrong user.
- A pending clarification resumes with the original turn’s settings. To disable an additional capability, send a new turn.
- Omitting managed on a later turn restores the normal defaults. Omit session\_id to start a new conversation.
- Control streaming with payload.stream and model selection with payload.manual\_selection or your workspace router. Attachments are supplied by the caller.

| Field          | What false does                                                                                                                 |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| tools          | Turns off tool calls and tool-driven actions for the turn.                                                                      |
| memory         | Turns off saved-memory recall and memory learning for the turn.                                                                 |
| history        | Omits prior session messages from the turn. Telos still saves the new messages.                                                 |
| context        | Skips automatic background context, including memory recall. Explicit message inputs such as file attachments remain available. |
| skills         | Skips automatic skill discovery. Explicitly selected and agent-assigned skills remain eligible.                                 |
| research       | Disables web search, web fetch, and deep research.                                                                              |
| delegation     | Disables subagent delegation and durable agent handoffs.                                                                        |
| sandbox        | Disables sandbox and local compute tools and sandbox-backed presentation runs.                                                  |
| connectors     | Disables connected account tools and automatic connector data retrieval.                                                        |
| browser        | Disables browser control. The research switch governs web search and fetch.                                                     |
| images         | Disables generated and edited images. The assistant can still read attached images.                                             |
| documents      | Disables document and file authoring tools and automatic canvas creation.                                                       |
| automations    | Disables automation tools and setup through chat.                                                                               |
| projects       | Disables Telos project and personal task management tools.                                                                      |
| background     | Disables durable background agent launches.                                                                                     |
| agent\_routing | Uses an agent only when the caller explicitly selects it.                                                                       |
| citations      | Omits structured citations from the reply.                                                                                      |
| widgets        | Omits interactive widgets and navigation suggestions.                                                                           |
| clarifications | Disables structured clarification pauses.                                                                                       |

[See the successful JSON response](assistant-api.md#read-reply)

## How the system message works

Before each turn, Telos creates a private system message for the model. It establishes how the assistant should operate for that turn and is kept separate from the user’s query and saved conversation history.

- Base instructions: Telos starts with the selected agent’s saved instructions when payload.agent\_id is set; otherwise it uses the platform’s chat instructions for the request context.
- Relevant context: Telos can add authorized user memory, project or document context, connected information, and current-time details when they apply to the request.
- Skill instructions: Explicitly selected, eligible installed skills are loaded into the turn’s context. Automatically discovered skills initially contribute their names and descriptions; the model can load their instructions when useful.
- Capabilities and policy: The message describes the tools actually available for the turn and the rules for using them. It can require an approval before a write, or state that tools are unavailable.
- Turn-specific assembly: Telos rebuilds the message for every turn, so it can reflect the selected agent, permissions, attachments, tools, and context available at that time.

Note: Use an agent for recurring instructions

The Assistant API does not accept a caller-supplied system or system\_message field. Put a reusable role, workflow, or output standard in a saved agent’s instructions, select that agent with payload.agent\_id, and put the task for this turn in payload.query. Platform safety, authorization, approval, and tool rules remain in force and cannot be overridden by agent instructions, context, or a user message.

## Choose a routing set

Configure enabled sets in Admin settings → Model routing before sending chat requests. A set expresses your goal, such as Absolute best, Speed, or Cost. Jev Auto chooses the use-case profile for your task, then an eligible model and reasoning effort approved by your company. A profile with one eligible model/effort pair uses it directly.

- Omitting routing\_set\_id uses the explicit profile’s set, or the company default\_set\_id. With neither available, the request fails with routing\_set\_required.
- Disabled or unconfigured sets return routing\_set\_unconfigured. A profile outside the selected set returns routing\_profile\_unavailable.
- Choosing both a router and a model returns routing\_selection\_conflict. GET /api/me/model-routing lists the models your workspace can run and their efforts.
- Top-level provider, model, and model\_key request fields are retired and return HTTP 422 with retired\_model\_selection; choose a model with manual\_selection instead.
- Unavailable credentials, no eligible models, unsupported efforts, and invalid Jev responses return typed errors. Telos does not substitute another model after a routing failure.

| Field                | How to use it                                                                                                                                                      |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| routing\_set\_id     | Choose an enabled company set. Copy its ID from your workspace configuration; names and IDs are editable.                                                          |
| routing\_profile\_id | Optional: pin an enabled use case inside that set. Omit it for Jev Auto.                                                                                           |
| manual\_selection    | Optional: choose a model instead of a router, as {model\_id, provider}. Send it without routing\_set\_id or routing\_profile\_id.                                  |
| reasoning\_effort    | Optional: none, low, medium, high, xhigh or max. Omitted means none for a model (medium when it cannot switch reasoning off) and the router’s choice for a router. |

Note: Use your workspace’s IDs

The examples below pin speed.everyday\_chat in a set named speed. Replace both IDs with enabled IDs from your company policy. To let Jev choose the use case, keep routing\_set\_id and omit routing\_profile\_id.

[Company model routing guide](../developers/chat.md#models)

## Send a message

Call POST /v1/assistant/messages from your backend. Put your message in payload.query and set stream to false for a JSON reply. Use a server-side API key with assistant:write and an external\_user\_id you have already created through /api/users. Select an enabled routing set and optionally pin a profile.

cURLTypeScript

```curl
curl "https://app.telosplatforms.com/v1/assistant/messages" \
  -H "Authorization: Bearer $TELOS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "external_user_id": "user_123",
    "surface": "core",
    "compaction": true,
    "payload": {
      "query": "What is the capital of France?",
      "routing_set_id": "speed",
      "routing_profile_id": "speed.everyday_chat",
      "reasoning_effort": "xhigh",
      "stream": false
    }
  }'
```

```typescript
const response = await fetch("https://app.telosplatforms.com/v1/assistant/messages", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.TELOS_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    external_user_id: "user_123",
    surface: "core",
    compaction: true,
    payload: { query: "What is the capital of France?", routing_set_id: "speed", routing_profile_id: "speed.everyday_chat", reasoning_effort: "xhigh", stream: false },
  }),
});
if (!response.ok) throw new Error(await response.text());

const reply = await response.json();
console.log(reply.response);
```

Note: Opt into prompt compaction

Set compaction to true alongside surface and payload for a core request. On compatible plain-text turns, Telos compacts standalone or fenced JSON in the query, sends a shorter history window to the model, and asks for a concise reply. You can still load the full saved transcript. The option defaults to false.

[Set up your API key and user](quickstart.md#create-user)

## Read the reply

The response field contains the assistant’s answer. Save session\_id to continue the conversation. Read model\_routing to see which model and reasoning effort served the turn. In this example, the selected binding applied high effort because it did not support the requested xhigh effort.

JSON

```json
{
  "response": "The capital of France is Paris.",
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
  "citations": []
}
```

- The example shows populated public routing fields. Additional surface and routing metadata can be returned, including nullable optional fields; clients must tolerate these.

## Continue the conversation

Send your next message to the same endpoint with the returned session\_id inside payload and the same external\_user\_id. Replace 123 below with your session ID. Each new message is routed using its supplied selection, the user’s saved preference, or the company default, even in an existing session. Approval continuations, clarification responses, and durable resumes retain their saved routing decision. Omit session\_id to start a new conversation.

JSON

```json
{
  "external_user_id": "user_123",
  "surface": "core",
  "payload": {
    "query": "What are three places to visit there?",
    "session_id": 123,
    "routing_set_id": "speed",
    "routing_profile_id": "speed.everyday_chat",
    "stream": false
  }
}
```

[Assistant API reference](https://app.telosplatforms.com/developers/reference/assistant)[Model routing](assistant-api.md#model-routing)

## Attach files

Upload a document or image with POST /v1/assistant/files as multipart form data, using the same external\_user\_id as the message that will use it. Telos extracts the text and returns an attachment object. Pass that object in payload.attachments on the next message. Supported formats include PDF, DOCX, PPTX, XLSX, CSV, plain text, and PNG, JPEG, or WebP images.

cURL200 responseNext message

```curl
curl --fail-with-body https://app.telosplatforms.com/v1/assistant/files \
  -H "Authorization: Bearer $TELOS_API_KEY" \
  -F "external_user_id=user_123" \
  -F "file=@project-brief.pdf"
```

```text
{
  "id": "attachment_01JEXAMPLE",
  "filename": "project-brief.pdf",
  "mime_type": "application/pdf",
  "size_bytes": 42103,
  "text": "Project brief...",
  "status": "extracted",
  "loader": "pymupdf",
  "attachment_kind": "document",
  "warnings": [],
  "page_count": 3
}
```

```text
{
  "external_user_id": "user_123",
  "surface": "core",
  "payload": {
    "query": "Summarize the attached brief.",
    "session_id": 123,
    "routing_set_id": "speed",
    "stream": false,
    "attachments": [
      {
        "id": "attachment_01JEXAMPLE",
        "filename": "project-brief.pdf",
        "mime_type": "application/pdf",
        "status": "extracted",
        "attachment_kind": "document",
        "text": "Project brief..."
      }
    ]
  }
}
```

- The id is a durable attachment handle owned by that app user. Uploading with one external\_user\_id and sending with another fails.
- status is extracted, partial, metadata\_only, or failed. Check warnings before relying on partial text.
- Uploads allow 20 requests per minute. Files that exceed ingestion limits return HTTP 413.

## Approve write actions

When a turn wants to change connected data, such as creating a ticket, Telos pauses before the write and returns it in pending\_action instead of running it. Show the action to your user, then send their decision to the approve or reject endpoint with the pending action’s id in the path and the rest of the pending action in payload. Approving resumes the turn and runs the action; rejecting records the decision and the assistant continues without it.

Approve

```approve
curl --fail-with-body https://app.telosplatforms.com/v1/assistant/actions/<ACTION_ID>/approve \
  -H "Authorization: Bearer $TELOS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "external_user_id": "user_123",
    "surface": "core",
    "payload": {
      "session_id": 123,
      "tool_name": "create_jira_ticket",
      "tool_arguments": {"title": "Follow up with design", "priority": "medium"}
    }
  }'
```

- Deciding actions needs the assistant:actions:approve permission on your key, separate from assistant:write.
- Only your user should decide. Your backend must confirm the signed-in user owns the session before calling approve or reject.
- Permitted tools that only read run during the turn. Actions that need approval are always returned in pending\_action first.

Note: API follow-up: completed actions

Telos never runs a pending write on its own. The current approve and reject response contract can return pending\_action as null after completion, which prevents a complete populated success example. Omit absent pending\_action in POST /v1/assistant/actions/{action\_id}/approve and /reject, updating response serialization, OpenAPI examples, clients, and regression tests together. No database migration is needed. This would let clients distinguish a new pending action from a completed turn without placeholder values.

## List, load, and delete sessions

Telos stores every conversation as a session owned by one app user. Use these endpoints to build a conversation list, restore a transcript after a refresh, or remove a conversation. Every call takes the external\_user\_id of the user who owns the session.

ListLoadDelete

```list
curl --fail-with-body "https://app.telosplatforms.com/v1/assistant/sessions?external_user_id=user_123&limit=20" \
  -H "Authorization: Bearer $TELOS_API_KEY"
```

```load
curl --fail-with-body "https://app.telosplatforms.com/v1/assistant/sessions/123?surface=core&external_user_id=user_123&limit=50" \
  -H "Authorization: Bearer $TELOS_API_KEY"
```

```delete
curl --fail-with-body -X DELETE "https://app.telosplatforms.com/v1/assistant/sessions/123?external_user_id=user_123" \
  -H "Authorization: Bearer $TELOS_API_KEY"
```

- List accepts limit (up to 200), cursor for the next page, and q to search. While pagination.has\_more is true, pass pagination.next\_cursor as cursor.
- Load returns up to limit messages (at most 200). While pagination.has\_older is true, pass pagination.oldest\_message\_id as before\_message\_id to load older messages.
- Delete removes the session and its stored transcript permanently and returns {"deleted": true, "session\_id": 123}.

## Streaming

Set payload.stream to true to receive the answer as it is generated. The same endpoint returns server-sent events (SSE) instead of a single JSON response. Use curl -N to display incoming events without buffering.

cURL200 SSE responseTerminal SSE error

```curl
curl -N "https://app.telosplatforms.com/v1/assistant/messages" \
  -H "Authorization: Bearer $TELOS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "external_user_id": "user_123",
    "surface": "core",
    "payload": {
      "query": "What is the capital of France?",
      "routing_set_id": "speed",
      "routing_profile_id": "speed.everyday_chat",
      "reasoning_effort": "xhigh",
      "stream": true
    }
  }'
```

```text
data: {"type":"model_routing","model_routing":{"id":"2ce51ec7-e26f-4bf7-b589-46c2d91f0b0b","policy_revision":4,"set_id":"speed","profile_id":"speed.everyday_chat","candidate_id":"openai.gpt-5.4","binding":{"provider":"openai","model":"gpt-5.4"},"reasoning_effort":"high","requested_reasoning_effort":"xhigh","initial_reasoning_effort":"high","effort_substitution_reason":"unsupported_effort_midpoint","effort_corrections":[],"requirements":{"input_modalities":["text"],"supported_parameters":[],"input_tokens":1200,"output_tokens":800,"structured_output":false},"candidate_exclusions":[{"binding":"anthropic.claude-haiku-5-5","reasons":["evaluation_only"]}]}}

data: {"type":"message_start"}

data: {"type":"text_start","id":"text_0"}

data: {"type":"text_delta","id":"text_0","delta":"Paris is the capital of France."}

data: {"type":"text_end","id":"text_0"}

data: {"response":"Paris is the capital of France.","parts":[{"type":"text","id":"text_0","text":"Paris is the capital of France."}],"payload_json":{"message_parts":[{"type":"text","id":"text_0","text":"Paris is the capital of France."}]},"message_id":456,"session_id":123,"type":"finish"}

data: {"response":"Paris is the capital of France.","parts":[{"type":"text","id":"text_0","text":"Paris is the capital of France."}],"payload_json":{"message_parts":[{"type":"text","id":"text_0","text":"Paris is the capital of France."}]},"message_id":456,"session_id":123,"type":"done"}
```

```text
data: {"type":"error","error":{"code":"endpoint_output_limit_exceeded"}}
```

- The response uses Content-Type: text/event-stream and x-telos-chat-stream: v2.
- The initial model\_routing event carries the persisted routing decision before answer events. Read its model\_routing object to display the selected set, profile, model, and reasoning effort.
- Each event carries JSON in a data: line and ends with a blank line. A network chunk may contain part of an event or several events; buffer until each complete event is available.
- Append each text\_delta event’s delta to the displayed answer once. Other events can report progress, tools, or structured content.
- The done event ends the turn and carries the final response and session information. Save its session\_id for follow-up messages; do not append the final response to the text you already displayed.
- Check the HTTP status before reading the stream. An explicitly supplied output budget above the selected endpoint limit returns HTTP 422 with endpoint\_output\_limit\_exceeded before streaming begins. Omitted budgets use a server default within the verified limit.
- Supplied budgets must be positive integers; zero, negative values, booleans, strings, and fractions return HTTP 422 with invalid\_output\_budget. Configured transport ceilings also apply to custom endpoints. Telos rejects an excessive budget rather than reducing it.
- After HTTP headers are sent, the status cannot change to 422. A later limit failure ends the stream with data: {"type":"error","error":{"code":"endpoint\_output\_limit\_exceeded"}} and no successful done event. Other trusted inference errors retain their code; unexpected failures use stream\_failed. Treat partial output as incomplete and do not retry unchanged over-limit requests.
- The Telos app displays an actionable error and removes the incomplete assistant reply. Your message remains in chat history after reload. Failed streams do not create completed assistant messages; Telos retains a separate failed-call record containing the safe error code and available token usage. API clients should also show terminal errors instead of accepting partial output as a complete answer.

[TypeScript stream reader example](../developers/chat.md#streaming)

## Errors and rate limits

Errors return JSON with a detail field. It is a string, a typed object with code and message, or a list of validation issues for the request envelope. Payload validation errors add field, such as payload.session\_id. Model-selection failures use the typed object, such as routing\_set\_unconfigured. Telos returns the error rather than substituting another model or user. Send Content-Type: application/json with every JSON request.

- Per-route limits: messages count toward your key’s model request limits; approve and reject 30 per minute, session reads 120, session deletes 60, and file uploads 20.

| Status | Meaning                                                                                      |
| ------ | -------------------------------------------------------------------------------------------- |
| 400    | Unsupported surface or operation, or the key owner has no workspace.                         |
| 401    | Missing or invalid developer API key.                                                        |
| 403    | The key lacks the required permission, or tried to act for a user outside its workspace.     |
| 404    | The external\_user\_id or session was not found. Create the user with POST /api/users first. |
| 422    | Missing surface, malformed payload, invalid query parameters, or a typed routing error.      |
| 429    | Rate limited. Wait for Retry-After seconds when it is present.                               |

[Production guide](../developers/production.md)
