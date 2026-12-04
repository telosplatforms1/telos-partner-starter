<!-- Generated from apiFrontEnd/src/docs. Do not edit; run npm run skills:bundle in apiFrontEnd. -->

# Inference API

Run one model turn for an agent you build. Send requests in the Anthropic or OpenAI format with the SDK you already use; Telos provides the models, routing sets, memory, and billing.

Source: [/docs/inference-api](https://app.telosplatforms.com/docs/inference-api).

## When to use the Inference API

Use the Inference API when your own code runs the harness: it builds the prompt, runs tools, and keeps history. Telos runs one model turn per request. Use the Assistant API instead when you want Telos to run the assistant for your app users.

- You already have an agent loop, an SDK integration, or a tool such as Claude Code, and want Telos models behind it.
- Your app uses the Anthropic SDK, the OpenAI SDK, or both. Each SDK calls the endpoint for its own format with the same key.
- You want your company’s routing sets to choose the model, or you want to pin an exact model.
- You want to run public benchmark suites or image and video jobs with your own tools.

| Endpoint                        | What it does                                                                                                                                                                                                                                                      |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| POST /v1/messages               | Run one model turn in the Anthropic Messages format                                                                                                                                                                                                               |
| POST /v1/chat/completions       | Run one model turn in the OpenAI Chat Completions format                                                                                                                                                                                                          |
| POST /v1/responses              | Run one model turn in the OpenAI Responses format (Codex); responses are not stored, so resend the conversation each turn. All three turn endpoints accept images (PNG, JPEG, GIF, WebP; 5 MB each, 20 per turn) for models whose catalog entry lists image input |
| POST /v1/messages/count\_tokens | Count input tokens for a Messages request; never billed                                                                                                                                                                                                           |
| GET /v1/models                  | List the model IDs and route:\<set\_id> values your key can use                                                                                                                                                                                                   |
| GET /v1/catalog                 | Browse the public model catalogue; no key required                                                                                                                                                                                                                |
| POST /v1/uploads                | Upload an image, audio, or video input for a job                                                                                                                                                                                                                  |
| POST /v1/jobs                   | Submit an image or video job, then poll GET /v1/jobs/{job\_id}                                                                                                                                                                                                    |
| GET /v1/benchmarks              | List benchmark suites and their exact cases                                                                                                                                                                                                                       |
| GET /v1/me                      | Check which user, workspace, and scopes a key acts with                                                                                                                                                                                                           |

Note: One permission covers it

The model, token-counting, upload, job, and benchmark endpoints need a developer API key with inference:write. GET /v1/catalog needs no key.

[Import memories through your MCP](partner-mcp-import.md)[Run your first model turn](quickstart.md#inference-message)[Inference API reference](https://app.telosplatforms.com/developers/reference/inference)

## Use the Anthropic or OpenAI SDK

All three endpoints use the same Telos models, routing sets, memory, metering, and billing. Pick your SDK and endpoint below. Each example uses a Telos key and makes one request.

Anthropic PythonAnthropic TypeScriptOpenAI Responses PythonOpenAI Responses TypeScriptOpenAI Chat PythonOpenAI Chat TypeScript

```text
# Install with: python -m pip install anthropic
import os
from anthropic import Anthropic

client = Anthropic(
    api_key=os.environ["TELOS_API_KEY"],
    base_url="https://app.telosplatforms.com",
)
message = client.messages.create(
    model="qwen3.5-9b",
    max_tokens=1024,
    messages=[{"role": "user", "content": "Help me plan my first week on a new project."}],
)
for block in message.content:
    if block.type == "text":
        print(block.text)
```

```text
// Install with: npm install @anthropic-ai/sdk
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: process.env.TELOS_API_KEY,
  baseURL: "https://app.telosplatforms.com",
});
const message = await client.messages.create({
  model: "qwen3.5-9b",
  max_tokens: 1024,
  messages: [{ role: "user", content: "Help me plan my first week on a new project." }],
});
for (const block of message.content) {
  if (block.type === "text") console.log(block.text);
}
```

```text
# Install with: python -m pip install openai
import os
from openai import OpenAI

client = OpenAI(
    api_key=os.environ["TELOS_API_KEY"],
    base_url="https://app.telosplatforms.com/v1",
)
response = client.responses.create(model="qwen3.5-9b", input="Help me plan my first week on a new project.")
print(response.output_text)
```

```text
// Install with: npm install openai
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.TELOS_API_KEY,
  baseURL: "https://app.telosplatforms.com/v1",
});
const response = await client.responses.create({ model: "qwen3.5-9b", input: "Help me plan my first week on a new project." });
console.log(response.output_text);
```

```text
# Install with: python -m pip install openai
import os
from openai import OpenAI

client = OpenAI(
    api_key=os.environ["TELOS_API_KEY"],
    base_url="https://app.telosplatforms.com/v1",
)
completion = client.chat.completions.create(
    model="qwen3.5-9b",
    messages=[{"role": "user", "content": "Help me plan my first week on a new project."}],
)
print(completion.choices[0].message.content)
```

```text
// Install with: npm install openai
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.TELOS_API_KEY,
  baseURL: "https://app.telosplatforms.com/v1",
});
const completion = await client.chat.completions.create({
  model: "qwen3.5-9b",
  messages: [{ role: "user", content: "Help me plan my first week on a new project." }],
});
console.log(completion.choices[0].message.content);
```

| Client                         | Base URL                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Endpoint it calls                                       |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| Anthropic SDKs and Claude Code | https\://app.telosplatforms.com                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | POST /v1/messages                                       |
| OpenAI SDKs                    | https\://app.telosplatforms.com/v1                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | POST /v1/chat/completions or POST /v1/responses         |
| Codex                          | https\://app.telosplatforms.com/v1. Run the Codex setup command on the Connect page; it saves a \[model\_providers.telos] block with wire\_api = "responses" and a \[model\_providers.telos.auth] command that prints your key, shared by the Codex app, CLI and IDE extension. To set it up by hand, use the same auth command, not env\_key: the Codex app does not read shell variables, and only command auth loads Telos models and routers into the Codex model picker. stream\_idle\_timeout\_ms and stream\_max\_retries in the provider block tune how long Codex waits and how often it retries | POST /v1/responses; GET /v1/models for the model picker |

Note: Pick the format your client already speaks

Text, supported images, client function tools, and streaming are available across the three formats. On Responses and Messages, Telos can also run a shell tool for any model (see Let Telos run shell commands below). Protocol-specific features are served only where the selected model supports them natively. Body fields the protocol does not declare are not forwarded. Unsupported advisory preferences may be omitted and reported in X-Telos-Omitted-Parameters; required tool, output, conversation, and security contracts return typed errors when they cannot be represented.

## Use it with your harness

Any harness that lets you set a custom Anthropic or OpenAI-compatible endpoint can run on Telos. Set its base URL, use your Telos key as the credential, and choose a model ID or route:\<set\_id> from GET /v1/models. Harnesses that only speak the OpenAI Responses API, such as Codex, use POST /v1/responses.

Claude CodeHermeslm-evaluation-harness

```text
# Point Claude Code at Telos for this shell.
export ANTHROPIC_BASE_URL="https://app.telosplatforms.com"
export ANTHROPIC_AUTH_TOKEN="$TELOS_API_KEY"
unset ANTHROPIC_API_KEY

# Add the Claude models Telos serves to the /model picker.
export CLAUDE_CODE_ENABLE_GATEWAY_MODEL_DISCOVERY=1

# The picker lists only IDs containing claude or anthropic,
# so set other models here. Claude Code also uses a smaller model for
# background tasks; point it at a Telos model too.
export ANTHROPIC_MODEL="qwen3.5-9b"
export ANTHROPIC_DEFAULT_HAIKU_MODEL="qwen3.5-9b"

claude
```

```hermes
# ~/.hermes/config.yaml
model:
  provider: custom
  api_mode: chat_completions
  default: "qwen3.5-9b"
  base_url: "https://app.telosplatforms.com/v1"
  api_key: "<YOUR_TELOS_API_KEY>"
```

```lm-evaluation-harness
OPENAI_API_KEY="$TELOS_API_KEY" lm_eval \
  --model local-chat-completions \
  --model_args model=qwen3.5-9b,base_url=https://app.telosplatforms.com/v1/chat/completions,num_concurrent=1 \
  --tasks gsm8k \
  --apply_chat_template
```

| Harness                          | Format                  | Setup                                                                                                                                                                                           |
| -------------------------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Claude Code                      | Anthropic Messages      | Set ANTHROPIC\_BASE\_URL to https\://app.telosplatforms.com and ANTHROPIC\_AUTH\_TOKEN to your key; set CLAUDE\_CODE\_ENABLE\_GATEWAY\_MODEL\_DISCOVERY=1 to list Telos Claude models in /model |
| Hermes                           | OpenAI Chat Completions | Connect Telos once, then use /model to select a model by name; Telos chooses its inference provider                                                                                             |
| lm-evaluation-harness            | OpenAI Chat Completions | Use the local-chat-completions model with base\_url set to the full /v1/chat/completions URL                                                                                                    |
| Other agents and SDK-based tools | Either format           | Use the base URL from the client settings table above for the format the tool speaks                                                                                                            |

Note: Get settings for your workspace

Platform → API keys → Connect lists the models and routers your workspace can use and gives you the base URL and model ID to copy. Use one key per person and harness so you can revoke each one on its own.

[Connect a model or router](https://app.telosplatforms.com/platform/api-keys/connect)[Run public benchmarks with lm-evaluation-harness](evals.md#own-tools)

## Discover a model once, then use its canonical ID

GET /v1/models requires an API key with inference:write and lists one entry per available model. Public IDs identify models without serving-provider namespaces. Display names are for people; copy the id into requests. Fresh harness setup, including Pi, saves these exact IDs automatically. The examples use a real catalogue identity, but your authenticated list determines availability. Telos chooses the lowest-cost eligible provider for the requested model. Token counting uses the same selection rule, is never billed, and returns 501 token\_counting\_unsupported if that provider cannot count exactly. Example responses are representative; generated text and usage vary.

Models requestModels responseMessages requestMessages responseChat requestChat responseResponses requestToken count requestToken count response

```text
curl --fail-with-body https://app.telosplatforms.com/v1/models   -H "Authorization: Bearer $TELOS_API_KEY"
```

```text
{
  "object": "list",
  "data": [
    {
      "type": "model",
      "object": "model",
      "id": "qwen3.5-9b",
      "display_name": "Qwen3.5-9B",
      "owned_by": "telos"
    }
  ],
  "has_more": false,
  "first_id": "qwen3.5-9b",
  "last_id": "qwen3.5-9b"
}
```

```text
curl --fail-with-body https://app.telosplatforms.com/v1/messages   -H "Authorization: Bearer $TELOS_API_KEY"   -H "Content-Type: application/json"   -d '{
  "model": "qwen3.5-9b",
  "metadata": {
    "conversation_id": "greeting-demo",
    "conversation_name": "Greeting test"
  },
  "max_tokens": 32,
  "stop_sequences": [
    "END"
  ],
  "messages": [
    {
      "role": "user",
      "content": "Say hello, then END."
    }
  ]
}'
```

```text
{
  "id": "msg_example",
  "type": "message",
  "role": "assistant",
  "model": "qwen3.5-9b",
  "content": [
    {
      "type": "text",
      "text": "Hello!"
    }
  ],
  "stop_reason": "stop_sequence",
  "stop_sequence": "END",
  "usage": {
    "input_tokens": 12,
    "output_tokens": 3
  }
}
```

```text
curl --fail-with-body https://app.telosplatforms.com/v1/chat/completions   -H "Authorization: Bearer $TELOS_API_KEY"   -H "Content-Type: application/json"   -d '{
  "model": "qwen3.5-9b",
  "metadata": {
    "conversation_id": "greeting-demo",
    "conversation_name": "Greeting test"
  },
  "max_tokens": 32,
  "compaction": true,
  "messages": [
    {
      "role": "user",
      "content": "Say hello."
    }
  ]
}'
```

```text
{
  "id": "chatcmpl_example",
  "object": "chat.completion",
  "created": 1792958400,
  "model": "qwen3.5-9b",
  "choices": [
    {
      "index": 0,
      "finish_reason": "stop",
      "message": {
        "role": "assistant",
        "content": "Hello!"
      }
    }
  ],
  "usage": {
    "prompt_tokens": 8,
    "completion_tokens": 3,
    "total_tokens": 11
  }
}
```

```text
curl --fail-with-body https://app.telosplatforms.com/v1/responses   -H "Authorization: Bearer $TELOS_API_KEY"   -H "Content-Type: application/json"   -d '{
  "model": "qwen3.5-9b",
  "metadata": {
    "conversation_id": "greeting-demo",
    "conversation_name": "Greeting test"
  },
  "max_output_tokens": 32,
  "input": "Say hello."
}'
```

```text
curl --fail-with-body https://app.telosplatforms.com/v1/messages/count_tokens   -H "Authorization: Bearer $TELOS_API_KEY"   -H "Content-Type: application/json"   -d '{
  "model": "qwen3.5-9b",
  "messages": [
    {
      "role": "user",
      "content": "Say hello."
    }
  ]
}'
```

```text
{
  "input_tokens": 8
}
```

- Set compaction to true at the top level of a Messages, Chat Completions, or Responses request. For compatible plain-text turns, Telos compacts standalone or fenced JSON in user text, removes identical adjacent messages, trims older conversation steps, and asks for a concise answer.
- For eligible turns with reasoning off, an omitted output limit is capped at 2,048 tokens or the model limit if lower. Caller-supplied limits take precedence. The option defaults to false.

Note: Responses API follow-up

POST /v1/responses returns a Response object with id, object, created\_at, status, model, output, and store. Usage is included when known; output items can contain text, reasoning, or tool calls. The API reference describes the response schema. Completed responses currently return error and incomplete\_details as null, which prevents a complete populated success example here. API follow-up: omit absent optional fields and update portable and native response serialization, OpenAPI, examples, and client tests together; no database migration is needed. Clients could then distinguish errors and incomplete output by field presence. Until then, accept null for absent values.

## Name conversations in Eval Suite

Set metadata.conversation\_name in the JSON request body for Messages, Chat Completions, or Responses, as shown in the examples above. Reuse metadata.conversation\_id on related requests to group them in Eval Suite Activity. The latest nonblank name is shown, up to 255 characters. The X-Telos-Conversation-Name header is deprecated; it still applies when metadata.conversation\_name is absent or blank.

- Eval Suite Activity also shows the sending API key’s name. Telos keeps conversation names as request metadata even with zero data retention, so keep sensitive content out of them.
- X-Telos-Conversation-ID is also supported for grouping. If you supply the ID in both places, the values must match.

[Name an Assistant API session](assistant-api.md#managed-chat)

## Choose a model or routing set

Set model to an ID from GET /v1/models. Use a canonical model ID, such as qwen3.5-9b, to select one model. Opaque mdl\_\* IDs and other internal identifiers are rejected. Refresh GET /v1/models and reselect a readable public ID after upgrading. Rerun harness setup to refresh cached models. Publisher aliases share one model entry. Distinct checkpoints, quantizations and previews retain their own explicit identities. Credentials and conversation history are retained. Use route:\<set\_id> to let one of your company’s routing sets choose the model for each request.

- Response model fields retain your requested canonical model or router ID. X-Telos-Model identifies the selected model by its readable canonical ID; it does not identify the serving provider. Replies also carry X-Telos-Routing-Decision-Id.
- Usage is billed to the model that answered. The router’s own calls are billed as model routing.
- seed is best effort: Telos sends it only to models that support it, and X-Telos-Omitted-Parameters names it when it was left out.
- A conversation too long for the chosen use case goes to another model of the same router that can hold it. When no model can, Telos removes the oldest steps after your first message, keeping the instructions, tools and latest step, and X-Telos-Context-Trimmed gives the number removed. If even that cannot fit, the request fails with 400 context\_length\_exceeded.
- Without max\_tokens, the answer may use all the room the conversation leaves in the model’s window, up to the model’s output limit. A larger max\_tokens is reduced to that room, and X-Telos-Output-Budget-Reduced gives the value sent.

[Compare models in the catalogue](models.md)[Company model routing guide](../developers/chat.md#models)

## What your harness handles

Each request is one model turn. Telos does not store the conversation, and runs no tools on this API except the shell tool you can ask it to run.

- History: To continue, append the reply and the next user message to messages and send the whole history again.
- Tools: Define tools in the request. The model returns tool calls; your code runs them and sends the results back in the next request. The one exception is the Telos-run shell described below.
- Streaming: Set stream to true for server-sent events in the format of the endpoint you called.
- Memory is off by default. Set memory\_enabled to true at the top level of a Messages, Chat Completions, or Responses request to use Telos memory for that turn if the key or grant permits it. When memory is off, X-Telos-Context and X-Telos-Memory both report disabled.
- Zero data retention: send the header X-Telos-Zero-Data-Retention: true to keep no prompt or response content for that request and to turn memory off for it. The response repeats the header. A workspace admin can turn the same rule on for every request; the header cannot turn that off.
- With memory enabled, Telos uses the key owner’s memory. Set external\_user\_id to an app user created with POST /api/users to use that person’s memory. An unknown ID returns 404 user\_not\_found.
- Rate limits: model requests (messages, chat completions, responses, assistant messages, decisions, evaluations and jobs) share one limit per key and one per paying workspace. The limits per key and per workspace rise in steps with the workspace’s tier: free (no payment) 20 and 60 per minute; tier1 ($5 paid) 60 and 600; tier2 ($100 paid) 300 and 1,500; tier3 ($500 paid) 1,000 and 5,000. A job counts as 3 requests. GET /v1/me shows your tier. A 429 names the limit and tier; honor Retry-After.

Warning: Give each person their own key

Without external\_user\_id, memory belongs to the key owner. Request attribution fields such as user do not select another user’s memory, so do not share one personal key across people. A server key for your app sends external\_user\_id on each request, so each app user has separate memory and the key owner’s memory stays out of their replies.

[Manage API keys](https://app.telosplatforms.com/platform/api-keys)

## Let Telos run shell commands

Declare a shell tool and Telos runs the model’s shell commands in one of your sandbox workspaces, for any model. Within one request, Telos runs each command, gives the model its output, and asks the model again until it answers. Files stay in the workspace between commands and between requests that reuse it.

Responses requestMessages request

```text
curl --fail-with-body https://app.telosplatforms.com/v1/responses \
  -H "Authorization: Bearer $TELOS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
  "model": "qwen3.5-9b",
  "input": "How many lines are in /etc/os-release?",
  "tools": [{"type": "shell", "environment": {"type": "container_auto", "network_policy": {"type": "disabled"}}}]
}'
```

```text
curl --fail-with-body https://app.telosplatforms.com/v1/messages \
  -H "Authorization: Bearer $TELOS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
  "model": "qwen3.5-9b",
  "max_tokens": 1024,
  "container": "<workspace id from an earlier reply>",
  "tools": [{"type": "code_execution_20250825", "name": "code_execution"}],
  "messages": [{"role": "user", "content": "Write hello.txt and show its contents."}]
}'
```

- Permissions: the key needs sandboxes:exec as well as inference:write, and sandboxes:write when Telos may create a workspace.
- Workspace ids: a number is an API workspace (POST /api/user-sandbox/workspaces); a UUID is a hosted workspace, which runs on that VM. Every response names the workspace in X-Telos-Workspace-Id.
- Network: on Responses, network\_policy disabled gives a new workspace no network and allowlist limits it to allowed\_domains. Without one, a new workspace follows your company’s sandbox policy, which may allow network access, unlike OpenAI’s default.
- Limits: at most 20 commands run per request by default; max\_tool\_calls lowers it on Responses. At the limit, a Responses reply ends incomplete with reason max\_tool\_calls and a Messages reply with stop\_reason pause\_turn. Resend the conversation to continue.
- Results: a non-zero exit code or a command that times out is output for the model. A sandbox that cannot run the command ends the request with its typed error, such as 503 sandbox\_unavailable.
- Client tools: your function tools still run in your code. When the model calls one in the same round as the shell, Telos runs the shell calls and ends the response, so you answer the function and resend everything.
- Billing and ownership: model tokens are billed per round as usual. Sandbox time is billed at the sandbox rates to the workspace owner. With external\_user\_id, that app user’s workspace is used.
- A shell with a local environment, or none, is still yours to run, as before. File uploads (file\_ids), skills, and memory limits are not supported and return 400 unsupported\_capability, as does combining the shell with hosted tools such as web search.

| Endpoint           | Declare                                                          | Choose the workspace                                                                                                                          | Calls and results come back as                                                                   |
| ------------------ | ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| POST /v1/responses | {"type": "shell", "environment": {"type": "container\_auto"}}    | container\_reference with container\_id names a workspace. container\_auto reuses the workspace of the shell calls you replay, or creates one | shell\_call and shell\_call\_output items                                                        |
| POST /v1/messages  | {"type": "code\_execution\_20250825", "name": "code\_execution"} | Send container with a workspace id to reuse it; without one, each request creates a workspace                                                 | server\_tool\_use and bash\_code\_execution\_tool\_result blocks, and the workspace in container |

Warning: Telos runs these tools even on your own provider key

With your own OpenAI or Anthropic key, a container shell or code\_execution\_20250825 tool used to go to that provider’s own containers. Telos now runs it in your Telos workspace instead. The shell is refused under zero data retention, because commands and their output are kept with the workspace.

[Cloud Sandboxes API guide](sandbox-api.md)
