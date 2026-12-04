<!-- Generated from apiFrontEnd/src/docs. Do not edit; run npm run skills:bundle in apiFrontEnd. -->

# Quick start

Set up the Telos skill in your coding agent, run a cloud sandbox, or make your first API request.

Source: [/docs/quickstart](https://app.telosplatforms.com/docs/quickstart).

## Build with your agent

Copy this prompt into your coding agent from your project. It installs the Build with Telos skill, checks for the Telos CLI, and installs the CLI if needed.

Agent prompt

```text
Install the build-with-telos skill in this project for my coding agent.
Download the skill bundle from:
https://app.telosplatforms.com/install/telos-skills.zip

Install the complete build-with-telos directory using this agent’s project skill layout.
Read SKILL.md now and follow its CLI setup step before helping me build with Telos.
If I haven't described what I'm building, ask me after setup.
```

[Build with the API](quickstart.md#create-api-key)

## Download the Telos skill

Unzip the bundle, copy the build-with-telos directory into your coding agent’s project skills folder, and ask your agent to follow its SKILL.md.

[Download Telos Skills](https://app.telosplatforms.com/install/telos-skills.zip)[Install the CLI yourself](cli-reference.md#install-the-cli)

## Create a sandbox and run a command

Check the hourly rates and sandbox quota. Confirm creation when prompted. The create command waits for readiness and prints the sandbox’s browser link. Run a command using the sandbox name, or use the link to open its terminal in the browser. If you reach the quota, run telos sandbox ls and pick an existing sandbox.

Shell

```shell
telos sandbox rates
telos create sandbox quickstart --wait
telos sandbox exec quickstart -- pwd
```

[Sandbox commands](cli-reference.md#sandboxes)

## Launch a coding harness in the cloud

To open Hermes in the sandbox from the previous step, run the named launch in an interactive terminal. For a new Linux sandbox, the second command opens the coding-agent picker. Choose Telos models or your own account and wait for the agent’s input prompt. Exit the agent to see the sandbox status and the commands to reopen it or put it to sleep. Sleeping pauses compute charges and retains your files on billed storage.

Hermes in the existing sandboxNew sandbox

```text
telos hermes --cloud --sandbox quickstart
```

```text
telos create harness sandbox quickstart-agent
```

[Harness and terminal commands](cli-reference.md#cloud-sessions)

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

Telos has two APIs. The Inference API runs one model turn for an agent you build. It accepts Anthropic Messages, OpenAI Responses, and OpenAI Chat Completions. The Assistant API runs the Telos assistant for your app users: you send one message, and Telos builds the prompt from the agent, memory, and connected context, runs permitted tools with approvals, and stores the session. Both live under /v1 and share developer keys, company routing sets, metering, and billing. Follow step 4 for the Inference API, or step 5 for the Assistant API.

|                      | Inference API                                                                                         | Assistant API                                                                                                             |
| -------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Use it when          | You have your own agent loop or SDK integration and want Telos models, routing, and billing behind it | You want a ready-made assistant for your app users, with memory, connected context, tools, and approvals handled by Telos |
| Who runs the harness | Your code                                                                                             | Telos                                                                                                                     |
| Conversation history | You resend the messages array each turn                                                               | Telos stores the session; you send session\_id                                                                            |
| Tools                | Your code runs them and returns results                                                               | Telos runs permitted tools and returns write actions for approval                                                         |
| Users                | The key owner, or an app user by external\_user\_id (memory only)                                     | The key owner, or an app user by external\_user\_id (memory, sessions, and connected context)                             |

[How the Inference API works](inference-api.md)[How the Assistant API works](assistant-api.md)

## 4. Inference API: run one model turn

Pick the SDK and language your app uses. The Anthropic SDK calls POST /v1/messages. The OpenAI SDK supports POST /v1/responses and POST /v1/chat/completions. Use your Telos API key with either SDK. Set model to a public ID from GET /v1/models, such as qwen3.5-9b, or to route:\<set\_id> to use a company routing set.

Anthropic PythonAnthropic TypeScriptOpenAI Responses PythonOpenAI Responses TypeScriptOpenAI Chat PythonOpenAI Chat TypeScriptcURL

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

Note: Your harness keeps the conversation

To continue, append the reply and the next user message to your history. Send the full history in messages for Messages or Chat Completions, or as an input list for Responses. The X-Telos-Model header names the model that answered. To use the memory of the app user from step 2, send memory\_enabled: true and external\_user\_id: "user\_123" in the request body.

[Use the Anthropic or OpenAI SDK](inference-api.md#sdks)[See request and response examples](inference-api.md#canonical-model-requests)[Compare models in the catalogue](models.md)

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
