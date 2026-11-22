<!-- Generated from apiFrontEnd/src/docs. Do not edit; run npm run skills:bundle in apiFrontEnd. -->

# Quick start

Make your first Telos API request with one server-side API key. Run your own harness on the Inference API, or let Telos run the assistant for your app users with the Assistant API.

Source: [/docs/quickstart](https://app.telosplatforms.com/docs/quickstart).

## 1. Create an API key

[Create an API key (opens in a new tab)](https://app.telosplatforms.com/platform/api-keys)

Sign in to your Telos workspace and create a developer API key with the permissions for the API you plan to use. One key can hold both sets. Save it as TELOS\_API\_KEY in your server environment.

Shell

```shell
export TELOS_API_KEY="<YOUR_TELOS_API_KEY>"
```

| API           | Permissions                                                            |
| ------------- | ---------------------------------------------------------------------- |
| Inference API | inference:write (Model inference); add users:write to create app users |
| Assistant API | users:write, assistant:write, and assistant:read                       |

Note: Run these examples on your server

Keep your API key in a server-side environment variable or secret manager. Your browser or mobile app calls your backend; your backend calls Telos.

## 2. Connect your app user

Create a user profile with an identifier from your app. Both APIs accept this external\_user\_id as an optional field: send it on a request and Telos acts for that user, with their own memory, inside your workspace. Without it, a request uses the key owner. Skip this step if only you use the key. You keep your existing login system. When a user connects their Telos account to your app, link them with POST /api/users/link; that user then moves to your app’s Telos connection.

cURLPythonTypeScript

```curl
curl --fail-with-body https://app.telosplatforms.com/api/users \
  -H "Authorization: Bearer $TELOS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"external_user_id": "user_123", "name": "Jane"}'
```

```python
import json
import os
from urllib.request import Request, urlopen

request = Request(
    "https://app.telosplatforms.com/api/users",
    headers={
        "Authorization": f"Bearer {os.environ['TELOS_API_KEY']}",
        "Content-Type": "application/json",
    },
    data=json.dumps({"external_user_id": "user_123", "name": "Jane"}).encode(),
    method="POST",
)
with urlopen(request) as response:
    print(json.load(response))
```

```typescript
// Run with Node.js 18+ on your server.
const response = await fetch("https://app.telosplatforms.com/api/users", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.TELOS_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ external_user_id: "user_123", name: "Jane" }),
});
if (!response.ok) throw new Error(await response.text());
console.log(await response.json());
```

[Read about user identity](../developers/users.md)

## 3. Choose your API

Telos has two APIs. The Inference API runs one model turn for an agent you build. It accepts both the Anthropic Messages and OpenAI Chat Completions formats, so Anthropic and OpenAI SDKs, Claude Code, and evaluation tools work once you change their base URL. The Assistant API runs the Telos assistant for your app users: you send one message, and Telos builds the prompt from the agent, memory, and connected context, runs permitted tools with approvals, and stores the session. Both live under /v1 and share developer keys, company routing sets, metering, and billing. Follow step 4 for the Inference API, or step 5 for the Assistant API.

|                      | Inference API                                                                                         | Assistant API                                                                                                             |
| -------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Use it when          | You have your own agent loop or SDK integration and want Telos models, routing, and billing behind it | You want a ready-made assistant for your app users, with memory, connected context, tools, and approvals handled by Telos |
| Who runs the harness | Your code                                                                                             | Telos                                                                                                                     |
| Conversation history | You resend the messages array each turn                                                               | Telos stores the session; you send session\_id                                                                            |
| Tools                | Your code runs them and returns results                                                               | Telos runs permitted tools and returns write actions for approval                                                         |
| Users                | The key owner, or an app user by external\_user\_id (memory only)                                     | The key owner, or an app user by external\_user\_id (memory, sessions, and connected context)                             |

[How the Inference API works](inference-api.md)[How the Assistant API works](assistant-api.md)

## 4. Inference API: run one model turn

Call POST /v1/messages in the Anthropic Messages format, or use an SDK you already have. Anthropic SDKs and Claude Code use https\://app.telosplatforms.com as their base URL; OpenAI SDKs use https\://app.telosplatforms.com/v1 with POST /v1/chat/completions or POST /v1/responses. The SDK tabs show all three. Set model to a readable public ID from GET /v1/models, such as qwen3.5-9b, or to route:\<set\_id> to let your company’s routing set choose.

cURLPythonTypeScriptPython SDKTypeScript SDK

```curl
curl --fail-with-body https://app.telosplatforms.com/v1/messages \
  -H "Authorization: Bearer $TELOS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "qwen3.5-9b",
    "max_tokens": 1024,
    "messages": [
      {"role": "user", "content": "Help me plan my first week on a new project."}
    ]
  }'
```

```python
import json
import os
from urllib.request import Request, urlopen

request = Request(
    "https://app.telosplatforms.com/v1/messages",
    headers={
        "Authorization": f"Bearer {os.environ['TELOS_API_KEY']}",
        "Content-Type": "application/json",
    },
    data=json.dumps({
        "model": "qwen3.5-9b",
        "max_tokens": 1024,
        "messages": [
            {"role": "user", "content": "Help me plan my first week on a new project."},
        ],
    }).encode(),
    method="POST",
)
with urlopen(request) as response:
    message = json.load(response)
    print(message["content"][0]["text"])
```

```typescript
// Run with Node.js 18+ on your server.
const response = await fetch("https://app.telosplatforms.com/v1/messages", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.TELOS_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model: "qwen3.5-9b",
    max_tokens: 1024,
    messages: [
      { role: "user", content: "Help me plan my first week on a new project." },
    ],
  }),
});
if (!response.ok) throw new Error(await response.text());
const message = await response.json();
console.log(message.content[0].text);
```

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

Note: Your harness keeps the conversation

Read the reply from the text block in content. To continue, append the reply and the next user message to messages and send the whole history again. The X-Telos-Model header names the model that answered. To use the memory of the app user from step 2, add "external\_user\_id": "user\_123" to the request body.

[Use the Anthropic or OpenAI SDK](inference-api.md#sdks)[Compare models in the catalogue](models.md)

## 5. Assistant API: send a message

Send one message for the user you created in step 2. Telos builds the prompt from the agent, memory, and connected context, runs permitted tools, and stores the session. These examples use an enabled routing set with the ID speed and return JSON; replace it with your workspace configuration.

cURLPythonTypeScript

```curl
curl --fail-with-body https://app.telosplatforms.com/v1/assistant/messages \
  -H "Authorization: Bearer $TELOS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "external_user_id": "user_123",
    "surface": "core",
    "payload": {
      "query": "Help me plan my first week on a new project.",
      "routing_set_id": "speed",
      "stream": false
    }
  }'
```

```python
import json
import os
from urllib.request import Request, urlopen

request = Request(
    "https://app.telosplatforms.com/v1/assistant/messages",
    headers={
        "Authorization": f"Bearer {os.environ['TELOS_API_KEY']}",
        "Content-Type": "application/json",
    },
    data=json.dumps({
        "external_user_id": "user_123",
        "surface": "core",
        "payload": {
            "query": "Help me plan my first week on a new project.",
            "routing_set_id": "speed",
            "stream": False,
        },
    }).encode(),
    method="POST",
)
with urlopen(request) as response:
    result = json.load(response)
    print(result["response"])
```

```typescript
// Run with Node.js 18+ on your server.
const response = await fetch("https://app.telosplatforms.com/v1/assistant/messages", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.TELOS_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    external_user_id: "user_123",
    surface: "core",
    payload: {
      query: "Help me plan my first week on a new project.",
      routing_set_id: "speed",
      stream: false,
    },
  }),
});
if (!response.ok) throw new Error(await response.text());
const result = await response.json();
console.log(result.response);
```

Note: Telos keeps the conversation

Read the answer from the response field. To continue, send only the next message with the returned session\_id as payload.session\_id and the same external\_user\_id.

[Sessions, files, and approvals](assistant-api.md)

## Where to go next

Add tools, streaming, and routing sets to your harness, or files, streaming, and approvals to your assistant. Use the API reference for request schemas and the production guide before shipping your integration.

[Inference API reference](https://app.telosplatforms.com/developers/reference/inference)[Assistant API guide](assistant-api.md)[Assistant API reference](https://app.telosplatforms.com/developers/reference/assistant)[Production guide](../developers/production.md)
