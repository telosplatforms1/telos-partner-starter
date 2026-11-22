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

Both formats run through the same Telos implementation with the same models, routing sets, memory, metering, and billing. Point each SDK at Telos with its base URL setting and your Telos key. An app that uses both SDKs can share one key and one set of model IDs.

Python SDKTypeScript SDK

```text
import os

from anthropic import Anthropic
from openai import OpenAI

key = os.environ["TELOS_API_KEY"]
prompt = [{"role": "user", "content": "Summarize this release note in one line."}]

anthropic = Anthropic(api_key=key, base_url="https://app.telosplatforms.com")
message = anthropic.messages.create(model="qwen3.5-9b", max_tokens=1024, messages=prompt)
print(message.content[0].text)

openai = OpenAI(api_key=key, base_url="https://app.telosplatforms.com/v1")
completion = openai.chat.completions.create(model="qwen3.5-9b", messages=prompt)
print(completion.choices[0].message.content)

response = openai.responses.create(model="qwen3.5-9b", input=prompt)
print(response.output_text)
```

```text
import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";

const apiKey = process.env.TELOS_API_KEY;
const prompt = [{ role: "user" as const, content: "Summarize this release note in one line." }];

const anthropic = new Anthropic({ apiKey, baseURL: "https://app.telosplatforms.com" });
const message = await anthropic.messages.create({ model: "qwen3.5-9b", max_tokens: 1024, messages: prompt });
console.log(message.content[0].type === "text" ? message.content[0].text : "");

const openai = new OpenAI({ apiKey, baseURL: "https://app.telosplatforms.com/v1" });
const completion = await openai.chat.completions.create({ model: "qwen3.5-9b", messages: prompt });
console.log(completion.choices[0].message.content);

const response = await openai.responses.create({ model: "qwen3.5-9b", input: prompt });
console.log(response.output_text);
```

| Client                                   | Base URL                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Endpoint it calls                                       |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| Anthropic SDKs and Claude Code           | https\://app.telosplatforms.com                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | POST /v1/messages                                       |
| OpenAI SDKs and OpenRouter-style clients | https\://app.telosplatforms.com/v1                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | POST /v1/chat/completions or POST /v1/responses         |
| Codex                                    | https\://app.telosplatforms.com/v1. Run the Codex setup command on the Connect page; it saves a \[model\_providers.telos] block with wire\_api = "responses" and a \[model\_providers.telos.auth] command that prints your key, shared by the Codex app, CLI and IDE extension. To set it up by hand, use the same auth command, not env\_key: the Codex app does not read shell variables, and only command auth loads Telos models and routers into the Codex model picker. stream\_idle\_timeout\_ms and stream\_max\_retries in the provider block tune how long Codex waits and how often it retries | POST /v1/responses; GET /v1/models for the model picker |

Note: Pick the format your client already speaks

Text, supported images, client function tools, and streaming are available across the three formats. Protocol-specific features and provider extensions require a compatible provider binding. Unsupported advisory preferences may be omitted and reported in X-Telos-Omitted-Parameters; required tool, output, conversation, and security contracts return typed errors when they cannot be represented.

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

## Choose a model or routing set

Set model to an ID from GET /v1/models. Use a canonical model ID, such as qwen3.5-9b, to select one model. Telos chooses its lowest-cost eligible provider and can fail over to compatible providers serving that same model. Opaque mdl\_\* IDs and provider binding IDs are rejected. Refresh GET /v1/models and reselect a readable public ID after upgrading. Rerun harness setup to refresh cached models. Verified provider copies and publisher aliases share one model entry. Telos chooses the lowest-cost eligible provider automatically. Distinct checkpoints, quantizations and previews retain their own explicit identities. Credentials and conversation history are retained. Use route:\<set\_id> to let one of your company’s routing sets choose the model for each request.

- Response model fields retain your requested canonical model or router ID. X-Telos-Model identifies the selected model by its readable canonical ID; it does not identify the serving provider. Replies also carry X-Telos-Routing-Decision-Id.
- Usage is billed to the model that answered. The router’s own calls are billed as model routing.
- seed is best effort: Telos sends it only to models that support it, and X-Telos-Omitted-Parameters names it when it was left out.
- A conversation too long for the chosen use case goes to another model of the same router that can hold it. When no model can, Telos removes the oldest steps after your first message, keeping the instructions, tools and latest step, and X-Telos-Context-Trimmed gives the number removed. If even that cannot fit, the request fails with 400 context\_length\_exceeded.
- Without max\_tokens, the answer may use all the room the conversation leaves in the model’s window, up to the model’s output limit. A larger max\_tokens is reduced to that room, and X-Telos-Output-Budget-Reduced gives the value sent.

[Compare models in the catalogue](models.md)[Company model routing guide](../developers/chat.md#models)

## What your harness handles

Each request is one model turn. Telos does not store the conversation or run tools on this API.

- History: To continue, append the reply and the next user message to messages and send the whole history again.
- Tools: Define tools in the request. The model returns tool calls; your code runs them and sends the results back in the next request.
- Streaming: Set stream to true for server-sent events in the format of the endpoint you called.
- Memory is off by default. Set memory\_enabled to true at the top level of a Messages, Chat Completions, or Responses request to use Telos memory for that turn if the key or grant permits it. When memory is off, X-Telos-Context and X-Telos-Memory both report disabled.
- With memory enabled, Telos uses the key owner’s memory. Set external\_user\_id to an app user created with POST /api/users to use that person’s memory. An unknown ID returns 404 user\_not\_found.
- Rate limits: model requests (messages, chat completions, responses, assistant messages, decisions, evaluations and jobs) share one limit per key and one per paying workspace. The limits per key and per workspace rise in steps with the workspace’s tier: free (no payment) 20 and 60 per minute; tier1 ($5 paid) 60 and 600; tier2 ($100 paid and 3 days after the first payment) 300 and 1,500; tier3 ($500 paid and 30 days after the first payment) 1,000 and 5,000. A job counts as 3 requests. GET /v1/me shows your tier. A 429 names the limit and tier; honor Retry-After.

Warning: Give each person their own key

Without external\_user\_id, memory belongs to the key owner. Request attribution fields such as user do not select another user’s memory, so do not share one personal key across people. A server key for your app sends external\_user\_id on each request, so each app user has separate memory and the key owner’s memory stays out of their replies.

[Manage API keys](https://app.telosplatforms.com/platform/api-keys)
