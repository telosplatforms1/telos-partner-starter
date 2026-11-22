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

## Build with the Cloud Sandboxes API

Keep the developer key on your server. For an app user, register their profile through POST /api/users, derive their external\_user\_id from your authenticated app session, and pass it consistently on workspace, execution, and download requests. Omit it to act as the key owner. Signed-in Telos sessions use their own identity.

- Workspace and command endpoints require the sandbox developer API to be enabled on your deployment. Execution also depends on the selected user’s rollout eligibility, runtime capacity, and policy.
- Use user\_123 as a placeholder for a registered app user and URL-encode query values. Take WORKSPACE\_ID, EXECUTION\_ID, and OUTPUT\_ID from actual responses.

| Scope           | Operations                                                                                                   |
| --------------- | ------------------------------------------------------------------------------------------------------------ |
| sandboxes:read  | Read sandbox status, list workspaces, inspect checkpoints and files, and retrieve execution logs and output. |
| sandboxes:write | Prewarm a sandbox, create or delete an API workspace, and name, restore, or fork checkpoints.                |
| sandboxes:exec  | Run or cancel commands, open a terminal, change files, and call Git operations.                              |

[Cloud Sandboxes API reference](https://app.telosplatforms.com/developers/reference/sandboxes)[Create a scoped API key](https://app.telosplatforms.com/platform/api-keys)[Register and map app users](../developers/users.md)

## Create a workspace and run a command

Use a workspace ID to run commands against the same files across requests.

- Create an empty API workspace or reuse the conversation ID for an existing conversation belonging to the selected user. API workspaces are listed separately from conversations.
- Optionally prewarm with POST /api/user-sandbox/ensure and the workspace ID as conversation\_id. The 202 response queues preparation. The status route shows the selected user’s aggregate runtime state.
- Submit a command with a unique idempotency\_key. Reuse that key for a retry of the same command. A command returns 202 while pending and 200 when complete. Check complete and status because HTTP 200 also covers a failed, timed-out, or cancelled execution.
- Poll status using execution\_id. Read stdout and stderr incrementally with the output endpoint and resume using next\_seq as after\_seq. For a background process, keep reading until the output endpoint returns complete.
- For file and Git operations that return 202, follow the workspace operations endpoint with the returned execution\_id to receive the operation’s result. Download output bytes using the returned download\_path and the same authenticated identity.

## Create an empty workspace

POST /api/user-sandbox/workspaces. Save workspace\_id from the response. This workspace is independent of the user’s conversations.

cURL

```curl
curl --fail-with-body -X POST "https://app.telosplatforms.com/api/user-sandbox/workspaces?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY" -H "Content-Type: application/json" -d '{"name":"Data preparation"}'
```

Note: Response contract follow-up

A new workspace is revision 0 and returns null size\_bytes, last\_used\_at, and expires\_at until it has a checkpoint. Omit absent optional properties in the public serializer and update the OpenAPI schema, client types, and serialization tests together. Clients can then distinguish absent metadata from populated values.

## Prepare a sandbox session

POST /api/user-sandbox/ensure. No request body. Requires sandboxes:write. Queues a session prewarm and returns 202 with runtime\_state preparing. Pass conversation\_id to target a workspace. Prewarming is optional because workspace commands can start a cold session.

cURL202 response

```curl
curl --fail-with-body -X POST "https://app.telosplatforms.com/api/user-sandbox/ensure?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY"
```

```text
{
  "id": "4b918740-85d7-45aa-a28d-22dc9274ea99",
  "status": "ready",
  "provider": "local_docker",
  "image_digest": "sha256:bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
  "last_used_at": "2026-09-15T12:00:00Z",
  "provisioning_job_id": "939b9cef-67b6-4fde-a231-f788a48732a2",
  "runtime_state": "preparing"
}
```

## Check sandbox readiness

GET /api/user-sandbox. Requires sandboxes:read. Reports the selected user’s sandbox registry and aggregates live sessions across their workspaces. A missing sandbox returns 404. runtime\_state is preparing, ready, running, or stopped; execution also checks the worker heartbeat and deployment policy.

cURL200 response

```curl
curl --fail-with-body -X GET "https://app.telosplatforms.com/api/user-sandbox?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY"
```

```text
{
  "id": "4b918740-85d7-45aa-a28d-22dc9274ea99",
  "status": "ready",
  "provider": "local_docker",
  "image_digest": "sha256:bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
  "last_used_at": "2026-09-15T12:00:00Z",
  "runtime_state": "ready",
  "active_sessions": 1
}
```

## Run a workspace command

POST /api/user-sandbox/workspaces/{workspace\_id}/commands. Save execution\_id from the response. wait\_seconds is 0–30. The response is 202 if still running and 200 once terminal. For a retry of the same command, resend its idempotency\_key.

cURL

```curl
curl --fail-with-body -X POST "https://app.telosplatforms.com/api/user-sandbox/workspaces/${WORKSPACE_ID}/commands?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY" -H "Content-Type: application/json" -d '{"command":"echo hello > hello.txt && cat hello.txt","idempotency_key":"hello-world-001","wait_seconds":0}'
```

Note: Response contract follow-up

Execution responses emit a nullable error\_code, and exit\_code is null before the process exits. Omit absent optional properties in the public serializer and update the OpenAPI schema, client types, and serialization tests together. Clients can then distinguish absent metadata from populated values.

## Check a command result

GET /api/sandbox-executions/{execution\_id}. Poll with the returned execution\_id. A 202 response has complete false. A 200 response is terminal. Check status and exit\_code for success.

cURL

```curl
curl --fail-with-body -X GET "https://app.telosplatforms.com/api/sandbox-executions/${EXECUTION_ID}?external_user_id=user_123&wait_seconds=10" -H "Authorization: Bearer $TELOS_API_KEY"
```

Note: Response contract follow-up

Execution responses emit a nullable error\_code, and exit\_code is null before the process exits. Omit absent optional properties in the public serializer and update the OpenAPI schema, client types, and serialization tests together. Clients can then distinguish absent metadata from populated values.

## Read command output records

GET /api/sandbox-executions/{execution\_id}/output. Start at after\_seq=-1 and use next\_seq on the next request. Read until complete is true. Background processes can continue producing records after their start command finishes.

cURL200 response

```curl
curl --fail-with-body -X GET "https://app.telosplatforms.com/api/sandbox-executions/${EXECUTION_ID}/output?external_user_id=user_123&after_seq=-1" -H "Authorization: Bearer $TELOS_API_KEY"
```

```text
{
  "status": "succeeded",
  "records": [
    {
      "seq": 0,
      "stream": "stdout",
      "data": "hello\n"
    }
  ],
  "next_seq": 0,
  "complete": true
}
```

## Download a chat compute output

GET /api/sandbox-executions/{execution\_id}/outputs/{output\_id}/download. Requires sandboxes:read. Use the identifiers from a command’s returned download\_path or a chat tool’s artifact link. The response contains the file bytes with the recorded Content-Type and attachment filename.

cURL200 response

```curl
curl --fail-with-body -X GET "https://app.telosplatforms.com/api/sandbox-executions/${EXECUTION_ID}/outputs/${OUTPUT_ID}/download?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY" --output output.bin
```

```text
HTTP 200
The response contains file bytes saved to output.bin.
```

## Host a persistent sandbox

On deployments with hosting enabled, create a workspace for Hermes, Linux, Android, or a custom image. Telos preserves the instance across requests. Configure idle sleep to reduce compute spend while keeping disk. Hosted compute and disk draw from the Telos credit wallet.

- Start with Hermes, or prepare a custom image in the background during setup. Use the rate card and a stable request key before launching.
- Create or select a private application endpoint. An authorized request wakes a sleeping instance. A wake can boot fresh, so keep durable application state on disk.
- Workspace admins can publish application ports and verify a custom hostname. Management ports stay private.

## Read hosted sandbox rates

GET /api/user-sandbox/hosted/rates. Retrieve the current retail rate card before choosing a runtime. These amounts are illustrative.

cURL200 response

```curl
curl --fail-with-body -X GET "https://app.telosplatforms.com/api/user-sandbox/hosted/rates?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY"
```

```text
{
  "version": "sandbox-2026-11",
  "disk_micros_per_gb_hour": 250,
  "runtimes": [
    "hermes",
    "linux",
    "android",
    "custom"
  ],
  "shapes": [
    {
      "name": "standard",
      "cpu": 2,
      "memory_gb": 4,
      "compute_micros_per_hour": 21000
    }
  ]
}
```

## Create a hosted Hermes sandbox

POST /api/user-sandbox/hosted/workspaces. The launch is asynchronous. Reuse request\_key with the same payload when retrying and poll the returned workspace ID.

cURL202 response

```curl
curl --fail-with-body -X POST "https://app.telosplatforms.com/api/user-sandbox/hosted/workspaces?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY" -H "Content-Type: application/json" -d '{"name":"Build assistant","request_key":"onboarding-assistant-1","runtime":"hermes","shape":"standard","disk_gb":12,"idle_seconds":900}'
```

```text
{
  "workspace_id": "c9c5d8c2-e2cd-4b8d-ad60-0065feeb77dc",
  "name": "Build assistant",
  "runtime": "hermes",
  "shape": "standard",
  "disk_gb": 12,
  "status": "queued",
  "desired": "running",
  "spend_micros": 0,
  "created_at": "2026-11-18T14:30:00Z",
  "idle_seconds": 900
}
```

## List hosted workspaces

GET /api/user-sandbox/hosted/workspaces. List the selected user’s hosted workspaces.

cURL200 response

```curl
curl --fail-with-body -X GET "https://app.telosplatforms.com/api/user-sandbox/hosted/workspaces?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY"
```

```text
[
  {
    "workspace_id": "c9c5d8c2-e2cd-4b8d-ad60-0065feeb77dc",
    "name": "Build assistant",
    "runtime": "hermes",
    "shape": "standard",
    "disk_gb": 12,
    "status": "running",
    "desired": "running",
    "spend_micros": 1400,
    "created_at": "2026-11-18T14:30:00Z",
    "idle_seconds": 900
  }
]
```

## Read a hosted workspace

GET /api/user-sandbox/hosted/workspaces/{workspace\_id}. Wait for running before opening a service. Android requires large or xlarge and exposes its screen privately on port 6901.

cURL200 response

```curl
curl --fail-with-body -X GET "https://app.telosplatforms.com/api/user-sandbox/hosted/workspaces/${WORKSPACE_ID}?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY"
```

```text
{
  "workspace_id": "c9c5d8c2-e2cd-4b8d-ad60-0065feeb77dc",
  "name": "Build assistant",
  "runtime": "hermes",
  "shape": "standard",
  "disk_gb": 12,
  "status": "running",
  "desired": "running",
  "spend_micros": 1400,
  "created_at": "2026-11-18T14:30:00Z",
  "idle_seconds": 900
}
```

## Manage a hosted workspace

POST /api/user-sandbox/hosted/workspaces/{workspace\_id}/lifecycle. Pass action as a query parameter. Supported actions are start, stop, sleep, wake and delete. Stop retains disk and disables wake. Deletion removes the instance and disk.

cURL202 response

```curl
curl --fail-with-body -X POST "https://app.telosplatforms.com/api/user-sandbox/hosted/workspaces/${WORKSPACE_ID}/lifecycle?external_user_id=user_123&action=sleep" -H "Authorization: Bearer $TELOS_API_KEY"
```

```text
{
  "workspace_id": "c9c5d8c2-e2cd-4b8d-ad60-0065feeb77dc",
  "name": "Build assistant",
  "runtime": "hermes",
  "shape": "standard",
  "disk_gb": 12,
  "status": "running",
  "desired": "sleeping",
  "spend_micros": 1400,
  "created_at": "2026-11-18T14:30:00Z",
  "idle_seconds": 900
}
```

## Run a hosted sandbox command

POST /api/user-sandbox/hosted/workspaces/{workspace\_id}/commands. Requires sandboxes:exec. Use the same request key and command to safely retry an uncertain result. Set background to true to start a long-lived service. On the Android preset, use ADB to control the emulator.

cURL200 response

```curl
curl --fail-with-body -X POST "https://app.telosplatforms.com/api/user-sandbox/hosted/workspaces/${WORKSPACE_ID}/commands?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY" -H "Content-Type: application/json" -d '{"command":"adb shell getprop sys.boot_completed","request_key":"check-android-boot-1"}'
```

```text
{
  "exit_code": 0,
  "stdout": "1\n",
  "stderr": "",
  "truncated": false
}
```

## List workspace images

GET /api/user-sandbox/hosted/images. Choose a ready image by image\_id when runtime is custom.

cURL200 response

```curl
curl --fail-with-body -X GET "https://app.telosplatforms.com/api/user-sandbox/hosted/images?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY"
```

```text
[
  {
    "image_id": "1f674824-fcfb-4c84-8d25-fa53092989c1",
    "name": "Build tools",
    "port": 8000,
    "status": "ready",
    "revision": 1,
    "digest": "sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
  }
]
```

## Import a custom image

POST /api/user-sandbox/hosted/images. Optional during onboarding. Supply image\_ref for an asynchronous registry import. For a private registry include registry\_username and registry\_password. To build a Dockerfile, send size\_bytes instead of image\_ref, then PUT the gzipped build context to the returned upload\_url without a Telos key.

cURL202 response

```curl
curl --fail-with-body -X POST "https://app.telosplatforms.com/api/user-sandbox/hosted/images?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY" -H "Content-Type: application/json" -d '{"name":"Build tools","port":8000,"image_ref":"ghcr.io/example-org/build-tools:v1"}'
```

```text
{
  "image_id": "1f674824-fcfb-4c84-8d25-fa53092989c1",
  "name": "Build tools",
  "port": 8000,
  "status": "queued"
}
```

## Start a Dockerfile build

POST /api/user-sandbox/hosted/images/{image\_id}/build. Call after uploading the build context. Poll the image list while the provider builds the image.

cURL202 response

```curl
curl --fail-with-body -X POST "https://app.telosplatforms.com/api/user-sandbox/hosted/images/${IMAGE_ID}/build?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY"
```

```text
{
  "image_id": "1f674824-fcfb-4c84-8d25-fa53092989c1",
  "name": "Build tools",
  "port": 8000,
  "status": "building"
}
```

## Read a cloud build log

GET /api/user-sandbox/hosted/images/{image\_id}/logs. Use the returned offset in the next request.

cURL200 response

```curl
curl --fail-with-body -X GET "https://app.telosplatforms.com/api/user-sandbox/hosted/images/${IMAGE_ID}/logs?external_user_id=user_123&offset=0" -H "Authorization: Bearer $TELOS_API_KEY"
```

```text
{
  "offset": 20,
  "data": "Building image...\n"
}
```

## List hosted endpoints

GET /api/user-sandbox/hosted/workspaces/{workspace\_id}/endpoints. Get the ports and URLs configured for the workspace.

cURL200 response

```curl
curl --fail-with-body -X GET "https://app.telosplatforms.com/api/user-sandbox/hosted/workspaces/${WORKSPACE_ID}/endpoints?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY"
```

```text
[
  {
    "endpoint_id": "1106de93-a904-454f-b6c2-f3018e44665f",
    "port": 8000,
    "visibility": "private",
    "url": "https://1106de93-a904-454f-b6c2-f3018e44665f.sandboxes.example.com"
  }
]
```

## Configure a hosted endpoint

PUT /api/user-sandbox/hosted/workspaces/{workspace\_id}/endpoints/{port}. Endpoints start private. Workspace admins can publish application ports and associate custom hostnames.

cURL200 response

```curl
curl --fail-with-body -X PUT "https://app.telosplatforms.com/api/user-sandbox/hosted/workspaces/${WORKSPACE_ID}/endpoints/8000?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY" -H "Content-Type: application/json" -d '{"visibility":"private","hostname":"app.example.com"}'
```

```text
{
  "endpoint_id": "1106de93-a904-454f-b6c2-f3018e44665f",
  "port": 8000,
  "visibility": "private",
  "url": "https://1106de93-a904-454f-b6c2-f3018e44665f.sandboxes.example.com",
  "hostname": "app.example.com",
  "dns_challenge": "replace-with-returned-challenge"
}
```

## Verify a custom domain

POST /api/user-sandbox/hosted/workspaces/{workspace\_id}/endpoints/{port}/verify. Point the hostname at Telos’s hosted ingress and set the TXT record \_telos-sandbox.\<hostname> to dns\_challenge.

cURL200 response

```curl
curl --fail-with-body -X POST "https://app.telosplatforms.com/api/user-sandbox/hosted/workspaces/${WORKSPACE_ID}/endpoints/8000/verify?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY"
```

```text
{
  "endpoint_id": "1106de93-a904-454f-b6c2-f3018e44665f",
  "port": 8000,
  "visibility": "private",
  "url": "https://app.example.com",
  "hostname": "app.example.com",
  "verified_at": "2026-11-18T14:35:00Z"
}
```

## Open a hosted service

POST /api/user-sandbox/hosted/workspaces/{workspace\_id}/endpoints/{port}/access. Open the access URL in a browser. Private links expire after 30 minutes. To open Hermes, use its private port 3737. For Android, use port 6901.

cURL200 response

```curl
curl --fail-with-body -X POST "https://app.telosplatforms.com/api/user-sandbox/hosted/workspaces/${WORKSPACE_ID}/endpoints/8000/access?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY"
```

```text
{
  "endpoint_id": "1106de93-a904-454f-b6c2-f3018e44665f",
  "port": 8000,
  "visibility": "private",
  "url": "https://1106de93-a904-454f-b6c2-f3018e44665f.sandboxes.example.com/?telos_hosted_token=replace-with-returned-token"
}
```
