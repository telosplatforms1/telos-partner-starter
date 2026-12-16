<!-- Generated from apiFrontEnd/src/docs. Do not edit; run npm run skills:bundle in apiFrontEnd. -->

# Cloud Sandboxes API

Create sandbox workspaces, run commands, and retrieve results from your application.

Source: [/docs/sandbox-api](https://app.telosplatforms.com/docs/sandbox-api).

## Build with the Cloud Sandboxes API

Keep the developer key on your server. For an app user, register their profile through POST /api/users, derive their external\_user\_id from your authenticated app session, and pass it consistently on workspace, execution, and download requests. Omit it to act as the key owner. Signed-in Telos sessions use their own identity.

- Workspace and command endpoints require the sandbox developer API to be enabled on your deployment. Execution also depends on the selected user’s rollout eligibility, runtime capacity, and policy.
- Use user\_123 as a placeholder for a registered app user and URL-encode query values. Take WORKSPACE\_ID, EXECUTION\_ID, and OUTPUT\_ID from actual responses.

| Scope           | Operations                                                                                                                         |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| sandboxes:read  | Read sandbox status and workspace options, list workspaces, inspect checkpoints and files, and retrieve execution logs and output. |
| sandboxes:write | Prewarm a sandbox, create, change, or delete an API workspace, and name, restore, or fork checkpoints.                             |
| sandboxes:exec  | Run or cancel commands, open a terminal, change files, and call Git operations.                                                    |

[Cloud Sandboxes API reference](https://app.telosplatforms.com/developers/reference/sandboxes)[Create a scoped API key](https://app.telosplatforms.com/platform/api-keys)[Register and map app users](../developers/users.md)

## Create a workspace and run a command

Use a workspace ID to run commands against the same files across requests.

- Create an empty API workspace or reuse the conversation ID for an existing conversation belonging to the selected user. API workspaces are listed separately from conversations.
- An API workspace may choose its own size, image, and network rules (deny, or an allowlist of hosts) within the company policy; GET /api/user-sandbox/options lists the choices and their prices. Each choice left out follows the company policy, and conversations always do. A size or image change starts a new sandbox at the next command; files stay.
- Optionally prewarm with POST /api/user-sandbox/ensure and the workspace ID as conversation\_id. The 202 response queues preparation. The status route shows the selected user’s aggregate runtime state.
- Submit a command with a unique idempotency\_key. Reuse that key for a retry of the same command. A command returns 202 while pending and 200 when complete. Check complete and status because HTTP 200 also covers a failed, timed-out, or cancelled execution.
- Poll status using execution\_id. Read stdout and stderr incrementally with the output endpoint and resume using next\_seq as after\_seq. For a background process, keep reading until the output endpoint returns complete.
- For file and Git operations that return 202, follow the workspace operations endpoint with the returned execution\_id to receive the operation’s result. Download output bytes using the returned download\_path and the same authenticated identity.

## Read workspace options

GET /api/user-sandbox/options. Lists the sizes (with their hourly price), images and network rules your API workspaces may choose now, within the company policy and what the sandbox provider runs. Under workspace\_hosts narrow an allowlist may name only allowed\_hosts; under extend, any host that is not blocked.

cURL200 response

```curl
curl --fail-with-body -X GET "https://app.telosplatforms.com/api/user-sandbox/options?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY"
```

```text
{
  "provider": "fargate",
  "sizes": [
    {
      "name": "standard",
      "cpu": 2,
      "memory_gb": 4,
      "compute_micros_per_hour": 18083
    },
    {
      "name": "large",
      "cpu": 4,
      "memory_gb": 8,
      "compute_micros_per_hour": 36165
    }
  ],
  "default_size": "standard",
  "launch_sizes": {
    "fargate": "standard"
  },
  "images": [
    "default"
  ],
  "default_image": "default",
  "egress": {
    "modes": [
      "policy",
      "deny",
      "allowlist"
    ],
    "workspace_hosts": "narrow",
    "allowed_hosts": [
      "pypi.org",
      ".pythonhosted.org",
      "github.com"
    ],
    "blocked_hosts": [],
    "public_downloads": true
  },
  "rate_card_version": "2026-11-22-agent37-x1.2"
}
```

## Create an empty workspace

POST /api/user-sandbox/workspaces. Save workspace\_id from the response. This workspace is independent of the user’s conversations. size, image and egress are optional: each one left out follows the company policy.

cURL

```curl
curl --fail-with-body -X POST "https://app.telosplatforms.com/api/user-sandbox/workspaces?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY" -H "Content-Type: application/json" -d '{"name":"Data preparation","size":"large","egress":{"mode":"allowlist","hosts":["pypi.org",".pythonhosted.org"]}}'
```

Note: Response contract follow-up

A new workspace is revision 0 and returns null size\_bytes, last\_used\_at, and expires\_at until it has a checkpoint. Omit absent optional properties in the public serializer and update the OpenAPI schema, client types, and serialization tests together. Clients can then distinguish absent metadata from populated values.

## Change an API workspace

PATCH /api/user-sandbox/workspaces/{workspace\_id}. Send only what changes; an omitted or null field stays as it is. "policy" returns size or image to the company's value, and egress mode "policy" returns the network rules. A size or image change starts a new sandbox at the next command; files stay. A narrower network rule reaches a running command within seconds; a wider one applies from the next command. Conversations follow the company policy and answer 409 sandbox\_workspace\_policy\_managed.

cURL200 response

```curl
curl --fail-with-body -X PATCH "https://app.telosplatforms.com/api/user-sandbox/workspaces/${WORKSPACE_ID}?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY" -H "Content-Type: application/json" -d '{"size":"policy","egress":{"mode":"deny"}}'
```

```text
{
  "workspace_id": 1842,
  "name": "Data preparation",
  "kind": "workspace",
  "created_at": "2026-11-17T14:00:00+00:00",
  "revision": 1,
  "size_bytes": 153,
  "last_used_at": "2026-11-17T14:00:00+00:00",
  "expires_at": "2026-12-17T14:00:00+00:00",
  "settings": {
    "egress": {
      "mode": "deny",
      "hosts": [],
      "public_downloads": false
    }
  },
  "effective": {
    "size": "standard",
    "launch_sizes": {
      "fargate": "standard"
    },
    "image": "default",
    "egress": {
      "mode": "deny",
      "hosts": [],
      "public_downloads": false
    }
  }
}
```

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

## Manage hosted workspaces

Use the hosted sandbox API to create persistent workspaces and manage endpoints and ports.

- Use the rate card and a stable request key before launching.
- Create or select a private application endpoint. An authorized request wakes a sleeping instance. A wake can boot fresh, so keep durable application state on disk.
- Omit egress and network\_policy\_id to get the rate card’s default\_egress. A new sandbox gets TELOS\_BASE\_URL, the Telos API address the Telos CLI uses, and a managed allowlist adds that host when it has room, unless the company blocks it.
- The terminal endpoint returns a link to the VM’s shell for your application. The reconnecting Terminal tab is part of the Telos dashboard and is not available through the API.

[Using hosted sandboxes in Telos](sandboxes.md#hosted-sandboxes)

## Read hosted sandbox rates

GET /api/user-sandbox/hosted/rates. Retrieve the current retail rate card before choosing a runtime. regions, capabilities, egress\_limit, resize\_states, and workspace\_limit (the most workspaces one payer holds) say what the hosted vendor offers. default\_egress is the network a new workspace gets when the request has no egress or network policy: open, unless the company's sandbox policy requires managed access or blocks hosts. These amounts are illustrative.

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
  ],
  "regions": [
    "us",
    "eu",
    "ap-south"
  ],
  "capabilities": [
    "backups",
    "dedicated",
    "egress_update",
    "env_update",
    "exec_root",
    "fork",
    "image_build",
    "image_import",
    "image_manage",
    "image_update",
    "logs",
    "resize",
    "restart",
    "sleep",
    "terminal"
  ],
  "egress_limit": 50,
  "resize_states": [
    "running"
  ],
  "workspace_limit": 5,
  "network_policies": [
    {
      "name": "Internal Support",
      "egress": {
        "mode": "allowlist",
        "hosts": [
          "docs.python.org"
        ]
      },
      "allow_web_search": false,
      "id": "207fa30b-b0da-463f-92f6-c42cb79586ad",
      "revision": 1,
      "is_default": true
    }
  ],
  "default_egress": "deny"
}
```

## List hosted network policies

GET /api/user-sandbox/hosted/network-policies. Read the active policies available to the current company. Each fresh sandbox has its own disk. On the Telos tools MCP, use sandbox\_list\_network\_policies to discover IDs, sandbox\_create\_hosted\_workspace to launch, and sandbox\_apply\_network\_policy to update a workspace. Admin credentials with sandboxes:policies:manage can publish and edit policies.

cURL200 response

```curl
curl --fail-with-body -X GET "https://app.telosplatforms.com/api/user-sandbox/hosted/network-policies?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY"
```

```text
[
  {
    "name": "Internal Support",
    "egress": {
      "mode": "allowlist",
      "hosts": [
        "docs.python.org",
        "203.0.113.10/32",
        "198.51.100.0/24"
      ]
    },
    "allow_web_search": false,
    "id": "207fa30b-b0da-463f-92f6-c42cb79586ad",
    "revision": 1,
    "is_default": true
  }
]
```

## Publish a hosted network policy

POST /api/user-sandbox/hosted/network-policies. Use a company admin credential with sandboxes:policies:manage. The first published policy becomes the default. Mix HTTPS domain patterns, IPv4 addresses, and IPv4 CIDR ranges in egress.hosts. IPv4 entries require an empty company blocked-host list. The response returns canonical CIDR entries. This same input is available in the sandbox\_publish\_network\_policy MCP tool.

cURL201 response

```curl
curl --fail-with-body -X POST "https://app.telosplatforms.com/api/user-sandbox/hosted/network-policies" -H "Authorization: Bearer $TELOS_API_KEY" -H "Content-Type: application/json" -d '{"name":"Internal Support","egress":{"mode":"allowlist","hosts":["docs.python.org","203.0.113.10","198.51.100.22/24"]},"allow_web_search":false}'
```

```text
[
  {
    "name": "Internal Support",
    "egress": {
      "mode": "allowlist",
      "hosts": [
        "docs.python.org",
        "203.0.113.10/32",
        "198.51.100.0/24"
      ]
    },
    "allow_web_search": false,
    "id": "207fa30b-b0da-463f-92f6-c42cb79586ad",
    "revision": 1,
    "is_default": true
  }
]
```

## Edit a hosted network policy

PATCH /api/user-sandbox/hosted/network-policies/{policy\_id}. Use an admin credential and the current revision. Send make\_default to select the default or archive to retire a non-default policy. Existing sandboxes keep their saved rules until explicitly updated.

cURL200 response

```curl
curl --fail-with-body -X PATCH "https://app.telosplatforms.com/api/user-sandbox/hosted/network-policies/${POLICY_ID}" -H "Authorization: Bearer $TELOS_API_KEY" -H "Content-Type: application/json" -d '{"revision":1,"name":"Support tools"}'
```

```text
[
  {
    "name": "Support tools",
    "egress": {
      "mode": "allowlist",
      "hosts": [
        "docs.python.org",
        "203.0.113.10/32",
        "198.51.100.0/24"
      ]
    },
    "allow_web_search": false,
    "id": "207fa30b-b0da-463f-92f6-c42cb79586ad",
    "revision": 2,
    "is_default": true
  }
]
```

## Create a hosted Hermes sandbox

POST /api/user-sandbox/hosted/workspaces. The launch is asynchronous. Reuse request\_key with the same payload when retrying and poll the returned workspace ID. Set source\_workspace\_id to fork a workspace (its disk, image, region, network and env), and monthly\_cap\_micros to stop compute at a monthly spend. startup is a shell command Telos runs after each boot (not after a wake), so a dev server or preview comes back after a restart or resize; output goes to \~/.telos/startup.log. A service reached through an endpoint must listen on 0.0.0.0, not 127.0.0.1. Domain entries in an egress allowlist pass HTTPS only. IPv4 address and CIDR entries match the destination address and require admin approval. Select a published network\_policy\_id, or omit network settings to use the company default.

cURL202 response

```curl
curl --fail-with-body -X POST "https://app.telosplatforms.com/api/user-sandbox/hosted/workspaces?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY" -H "Content-Type: application/json" -d '{"name":"Build assistant","request_key":"onboarding-assistant-1","runtime":"hermes","shape":"standard","disk_gb":12,"idle_seconds":900,"network_policy_id":"207fa30b-b0da-463f-92f6-c42cb79586ad"}'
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
  "idle_seconds": 900,
  "network_policy": {
    "id": "207fa30b-b0da-463f-92f6-c42cb79586ad",
    "name": "Internal Support",
    "revision": 1
  },
  "egress": {
    "mode": "allowlist",
    "hosts": [
      "docs.python.org"
    ]
  },
  "allow_web_search": false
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

## Read hosted workspace history

GET /api/user-sandbox/hosted/workspaces/{workspace\_id}/history. Returns recent lifecycle changes and completed operations, newest first, followed by workspace creation.

cURL200 response

```curl
curl --fail-with-body -X GET "https://app.telosplatforms.com/api/user-sandbox/hosted/workspaces/${WORKSPACE_ID}/history?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY"
```

```text
[
  {
    "kind": "status",
    "action": "running",
    "occurred_at": "2026-11-29T14:02:00Z"
  },
  {
    "kind": "created",
    "action": "created",
    "occurred_at": "2026-11-29T14:00:00Z"
  }
]
```

## Change a hosted workspace

PATCH /api/user-sandbox/hosted/workspaces/{workspace\_id}. Send only what changes. name and metadata change at once. egress, env and idle\_seconds reach the VM through one configure operation; a second change waits until it finishes (409 sandbox\_hosted\_busy). Env merges, null removes a name, and changes apply on the next restart. Env values are never returned. shape and disk\_gb resize (billing switches when the VM shows the new size; disk only grows). A resize restarts the VM and is accepted only in the states GET /rates lists as resize\_states (409 sandbox\_hosted\_resize\_state otherwise). image\_id or refresh\_preset moves the VM to another image. monthly\_cap\_micros and startup change at once; a new startup starts at the next wake or boot that has not run it. To apply a published policy, send network\_policy\_id alone as the network change. Poll operation and last\_operation to confirm the result.

cURL202 response

```curl
curl --fail-with-body -X PATCH "https://app.telosplatforms.com/api/user-sandbox/hosted/workspaces/${WORKSPACE_ID}?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY" -H "Content-Type: application/json" -d '{"egress":{"mode":"allowlist","hosts":["pypi.org",".pythonhosted.org"]},"env":{"LOG_LEVEL":"debug"}}'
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
  "idle_seconds": 900,
  "egress": {
    "mode": "allowlist",
    "hosts": [
      "pypi.org",
      ".pythonhosted.org"
    ]
  },
  "env_keys": [
    "LOG_LEVEL"
  ],
  "operation": "configure"
}
```

## Manage a hosted workspace

POST /api/user-sandbox/hosted/workspaces/{workspace\_id}/lifecycle. Pass action as a query parameter: start, stop, sleep, wake, restart (when capabilities include restart) or delete. start, wake, sleep and restart become the workspace's operation until the VM reaches the new state. Stop retains disk and disables wake. Deletion removes the instance and disk.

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
  "desired": "running",
  "spend_micros": 1400,
  "created_at": "2026-11-18T14:30:00Z",
  "idle_seconds": 900,
  "operation": "sleep"
}
```

## Run a hosted sandbox command

POST /api/user-sandbox/hosted/workspaces/{workspace\_id}/commands. Requires sandboxes:exec. Use the same request key and command to safely retry an uncertain result. Set background to true to start a long-lived service. On the Android preset, use ADB to control the emulator. Set user to root when capabilities include exec\_root.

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

## Read a hosted workspace's logs

GET /api/user-sandbox/hosted/workspaces/{workspace\_id}/logs. The last lines the workspace's main process wrote, when capabilities include logs. tail is 1 to 2000 (default 200).

cURL200 response

```curl
curl --fail-with-body -X GET "https://app.telosplatforms.com/api/user-sandbox/hosted/workspaces/${WORKSPACE_ID}/logs?external_user_id=user_123&tail=100" -H "Authorization: Bearer $TELOS_API_KEY"
```

```text
{
  "logs": "hermes: listening on :3737\n"
}
```

## List hosted files

GET /api/user-sandbox/hosted/workspaces/{workspace\_id}/files. Same call as the workspace API, on the VM's home directory. Needs python3 3.9 or later in the image (501 sandbox\_python\_unavailable otherwise). Lists entries under a workspace-relative path. Size is present as a number for regular files; directories and links return a null size.

cURL200 response

```curl
curl --fail-with-body -X GET "https://app.telosplatforms.com/api/user-sandbox/hosted/workspaces/${WORKSPACE_ID}/files?external_user_id=user_123&path=.&depth=1" -H "Authorization: Bearer $TELOS_API_KEY"
```

```text
{
  "entries": [
    {
      "path": "hello.txt",
      "type": "file",
      "size": 6,
      "modified": 1794924000
    }
  ],
  "truncated": false
}
```

## Read file metadata

GET /api/user-sandbox/hosted/workspaces/{workspace\_id}/files/stat. Same call as the workspace API, on the VM's home directory. Needs python3 3.9 or later in the image (501 sandbox\_python\_unavailable otherwise). Reads one entry’s type and modification time in Unix seconds. Size is null for directories and links.

cURL200 response

```curl
curl --fail-with-body -X GET "https://app.telosplatforms.com/api/user-sandbox/hosted/workspaces/${WORKSPACE_ID}/files/stat?external_user_id=user_123&path=hello.txt" -H "Authorization: Bearer $TELOS_API_KEY"
```

```text
{
  "path": "hello.txt",
  "type": "file",
  "size": 6,
  "modified": 1794924000
}
```

## Read a hosted file

GET /api/user-sandbox/hosted/workspaces/{workspace\_id}/files/content. Same call as the workspace API, on the VM's home directory. Needs python3 3.9 or later in the image (501 sandbox\_python\_unavailable otherwise). Small files return content as UTF-8 or content\_base64. Larger files return download\_path, a files/download link on this workspace.

cURL200 response

```curl
curl --fail-with-body -X GET "https://app.telosplatforms.com/api/user-sandbox/hosted/workspaces/${WORKSPACE_ID}/files/content?external_user_id=user_123&path=hello.txt" -H "Authorization: Bearer $TELOS_API_KEY"
```

```text
{
  "path": "hello.txt",
  "size": 6,
  "content": "hello\n"
}
```

## Write a hosted file

PUT /api/user-sandbox/hosted/workspaces/{workspace\_id}/files/content. Same call as the workspace API, on the VM's home directory. Needs python3 3.9 or later in the image (501 sandbox\_python\_unavailable otherwise). Send file bytes as the request body. This creates parent directories and replaces an existing file. Uploads are limited to 32 MB.

cURL200 response

```curl
curl --fail-with-body -X PUT "https://app.telosplatforms.com/api/user-sandbox/hosted/workspaces/${WORKSPACE_ID}/files/content?external_user_id=user_123&path=hello.txt" -H "Authorization: Bearer $TELOS_API_KEY"
```

```text
{
  "path": "hello.txt",
  "size": 6
}
```

## Extract a tar archive

PUT /api/user-sandbox/hosted/workspaces/{workspace\_id}/files/archive. Same call as the workspace API, on the VM's home directory. Needs python3 3.9 or later in the image (501 sandbox\_python\_unavailable otherwise). Send tar or tar.gz bytes. The archive can contain regular files and directories with relative paths.

cURL200 response

```curl
curl --fail-with-body -X PUT "https://app.telosplatforms.com/api/user-sandbox/hosted/workspaces/${WORKSPACE_ID}/files/archive?external_user_id=user_123&path=input" -H "Authorization: Bearer $TELOS_API_KEY"
```

```text
{
  "path": "input",
  "files": 1
}
```

## Create a hosted directory

POST /api/user-sandbox/hosted/workspaces/{workspace\_id}/files/mkdir. Same call as the workspace API, on the VM's home directory. Needs python3 3.9 or later in the image (501 sandbox\_python\_unavailable otherwise). Creates the requested directory and any missing parent directories.

cURL

```curl
curl --fail-with-body -X POST "https://app.telosplatforms.com/api/user-sandbox/hosted/workspaces/${WORKSPACE_ID}/files/mkdir?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY" -H "Content-Type: application/json" -d '{"path":"results"}'
```

Note: Response contract follow-up

The directory result has a null size because size applies to regular files. Omit absent optional properties in the public serializer and update the OpenAPI schema, client types, and serialization tests together. Clients can then distinguish absent metadata from populated values.

## Move a hosted file

POST /api/user-sandbox/hosted/workspaces/{workspace\_id}/files/move. Same call as the workspace API, on the VM's home directory. Needs python3 3.9 or later in the image (501 sandbox\_python\_unavailable otherwise). Move or rename a file. Send overwrite true only if the existing destination should be replaced.

cURL200 response

```curl
curl --fail-with-body -X POST "https://app.telosplatforms.com/api/user-sandbox/hosted/workspaces/${WORKSPACE_ID}/files/move?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY" -H "Content-Type: application/json" -d '{"source":"hello.txt","destination":"greeting.txt"}'
```

```text
{
  "path": "greeting.txt",
  "type": "file",
  "size": 6,
  "modified": 1794924000
}
```

## Delete a hosted file

DELETE /api/user-sandbox/hosted/workspaces/{workspace\_id}/files. Same call as the workspace API, on the VM's home directory. Needs python3 3.9 or later in the image (501 sandbox\_python\_unavailable otherwise). Deletes a workspace file or link. Use recursive=true only to remove an entire directory tree.

cURL200 response

```curl
curl --fail-with-body -X DELETE "https://app.telosplatforms.com/api/user-sandbox/hosted/workspaces/${WORKSPACE_ID}/files?external_user_id=user_123&path=hello.txt" -H "Authorization: Bearer $TELOS_API_KEY"
```

```text
{
  "path": "hello.txt",
  "deleted": true
}
```

## Search hosted files

GET /api/user-sandbox/hosted/workspaces/{workspace\_id}/files/search. Same call as the workspace API, on the VM's home directory. Needs python3 3.9 or later in the image (501 sandbox\_python\_unavailable otherwise). Search by filename glob, literal text, or both. Read truncated to detect a capped result.

cURL200 response

```curl
curl --fail-with-body -X GET "https://app.telosplatforms.com/api/user-sandbox/hosted/workspaces/${WORKSPACE_ID}/files/search?external_user_id=user_123&name=*.txt&text=hello" -H "Authorization: Bearer $TELOS_API_KEY"
```

```text
{
  "matches": [
    {
      "path": "hello.txt",
      "line": 1,
      "text": "hello"
    }
  ],
  "truncated": false
}
```

## Run Git on a hosted workspace

POST /api/user-sandbox/hosted/workspaces/{workspace\_id}/git/{action}. Same call as the workspace API, on the VM's home directory. Needs python3 3.9 or later in the image (501 sandbox\_python\_unavailable otherwise). Actions include clone, status, diff, log, checkout, add, and commit. Clone accepts public HTTPS repositories allowed by workspace policy.

cURL200 response

```curl
curl --fail-with-body -X POST "https://app.telosplatforms.com/api/user-sandbox/hosted/workspaces/${WORKSPACE_ID}/git/{action}?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY" -H "Content-Type: application/json" -d '{"path":"repo"}'
```

```text
{
  "output": "## main...origin/main\n"
}
```

## Download a hosted workspace file

GET /api/user-sandbox/hosted/workspaces/{workspace\_id}/files/download. Streams a file of any size, read from the VM in ranges. files/content returns this link for files over 32 KiB.

cURL200 response

```curl
curl --fail-with-body -X GET "https://app.telosplatforms.com/api/user-sandbox/hosted/workspaces/${WORKSPACE_ID}/files/download?external_user_id=user_123&path=build%2Foutput.zip" -H "Authorization: Bearer $TELOS_API_KEY" --output output.bin
```

```text
HTTP 200
The response contains file bytes saved to output.bin.
```

## Open a terminal on a hosted workspace

POST /api/user-sandbox/hosted/workspaces/{workspace\_id}/terminal. Requires sandboxes:exec and the terminal capability. Returns a private link to a shell on the VM, as for a workspace. Anyone holding the link can use the shell until it expires; a new link replaces the previous one.

cURL200 response

```curl
curl --fail-with-body -X POST "https://app.telosplatforms.com/api/user-sandbox/hosted/workspaces/${WORKSPACE_ID}/terminal?external_user_id=user_123&ttl_minutes=30" -H "Authorization: Bearer $TELOS_API_KEY"
```

```text
{
  "url": "https://5f0e2c1a-7d3b-4e8f-9a61-2b4c6d8e0f13.hosting.example.net/?telos_hosted_token=Zx9_example",
  "expires_at": "2026-11-21T15:00:00Z"
}
```

## Issue a named terminal session ticket

POST /api/user-sandbox/hosted/workspaces/{workspace\_id}/session-ticket. Issues a private ticket scoped to the requested action and name on a running coding-harness workspace. Keep the URL private.

cURL200 response

```curl
curl --fail-with-body -X POST "https://app.telosplatforms.com/api/user-sandbox/hosted/workspaces/${WORKSPACE_ID}/session-ticket?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY" -H "Content-Type: application/json" -d '{"action":"attach","name":"build"}'
```

```text
{
  "url": "https://terminal.example.net/?telos_hosted_token=Zx9_example",
  "expires_at": "2026-11-29T16:02:00Z",
  "link_id": "f019af4b-1506-4efe-a410-21b1b3888c44"
}
```

## Revoke a named terminal session ticket

DELETE /api/user-sandbox/hosted/workspaces/{workspace\_id}/session-ticket/{link\_id}. Revokes the named terminal ticket identified by link\_id for this workspace.

cURL

```curl
curl --fail-with-body -X DELETE "https://app.telosplatforms.com/api/user-sandbox/hosted/workspaces/${WORKSPACE_ID}/session-ticket/${LINK_ID}?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY"
```

## Open an SSH tunnel to a hosted workspace

POST /api/user-sandbox/hosted/workspaces/{workspace\_id}/ssh. Requires sandboxes:exec and the ssh capability. public\_key is added to the VM user's \~/.ssh/authorized\_keys; keys stay on this VM and are never registered with the vendor. Put "workspace \<host\_key>" in known\_hosts, then run: TELOS\_SSH\_URL=\<url> TELOS\_SSH\_TOKEN=\<token> ssh -o ProxyCommand=telos-ssh-proxy -o UserKnownHostsFile=known\_hosts \<user>@workspace (telos-ssh-proxy ships with the TypeScript SDK). The link lasts ttl\_minutes (default 60, at most 480). Links stay valid together, one per device or agent (up to 20; one more is 409 sandbox\_hosted\_link\_limit), so a new link never ends another's sessions. Call again after the VM restarts.

cURL200 response

```curl
curl --fail-with-body -X POST "https://app.telosplatforms.com/api/user-sandbox/hosted/workspaces/${WORKSPACE_ID}/ssh?external_user_id=user_123&ttl_minutes=60" -H "Authorization: Bearer $TELOS_API_KEY" -H "Content-Type: application/json" -d '{"public_key":"ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIHkkU5Qe6Xf2ZRwP2YEMcD4AyA1XJcJb8T/9HJtVi9xY laptop"}'
```

```text
{
  "url": "wss://9a61e2c1-7d3b-4e8f-9a61-2b4c6d8e0f13.hosting.example.net/",
  "token": "Qp4_example",
  "user": "root",
  "host_key": "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIHE9example",
  "link_id": "7b2e4c1d-5a6f-4e3b-9c8d-0f1e2d3c4b5a",
  "expires_at": "2026-11-21T15:30:00Z"
}
```

## List a hosted workspace's SSH links

GET /api/user-sandbox/hosted/workspaces/{workspace\_id}/ssh. The SSH links still valid, newest first. Tokens are shown only when a link is made.

cURL200 response

```curl
curl --fail-with-body -X GET "https://app.telosplatforms.com/api/user-sandbox/hosted/workspaces/${WORKSPACE_ID}/ssh?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY"
```

```text
[
  {
    "link_id": "7b2e4c1d-5a6f-4e3b-9c8d-0f1e2d3c4b5a",
    "created_at": "2026-11-21T14:30:00Z",
    "expires_at": "2026-11-21T15:30:00Z"
  }
]
```

## End one or all of a hosted workspace's SSH links

DELETE /api/user-sandbox/hosted/workspaces/{workspace\_id}/ssh. Requires sandboxes:exec. With link\_id, that link alone ends; without it, every SSH link ends. Their tokens stop working and open sessions close within 30 seconds.

cURL

```curl
curl --fail-with-body -X DELETE "https://app.telosplatforms.com/api/user-sandbox/hosted/workspaces/${WORKSPACE_ID}/ssh?external_user_id=user_123&link_id=7b2e4c1d-5a6f-4e3b-9c8d-0f1e2d3c4b5a" -H "Authorization: Bearer $TELOS_API_KEY"
```

## List SSH and terminal connections to a hosted workspace

GET /api/user-sandbox/hosted/workspaces/{workspace\_id}/access-sessions. Newest first. end\_reason is closed, expired (the link's lifetime), revoked (a replaced or ended link, a stopped, deleted or held workspace), or error. No keystrokes or file content are kept.

cURL200 response

```curl
curl --fail-with-body -X GET "https://app.telosplatforms.com/api/user-sandbox/hosted/workspaces/${WORKSPACE_ID}/access-sessions?external_user_id=user_123&limit=50" -H "Authorization: Bearer $TELOS_API_KEY"
```

```text
[
  {
    "session_id": "3c1f5e2a-8b4d-4f6e-9a7c-1d2e3f405162",
    "kind": "ssh",
    "started_at": "2026-11-21T14:31:02Z",
    "ended_at": "2026-11-21T14:48:40Z",
    "end_reason": "closed",
    "bytes_in": 18342,
    "bytes_out": 922118
  }
]
```

## List a hosted workspace's backups

GET /api/user-sandbox/hosted/workspaces/{workspace\_id}/revisions. The disk's backups, newest first, when capabilities include backups. A workspace's checkpoints use the same route.

cURL200 response

```curl
curl --fail-with-body -X GET "https://app.telosplatforms.com/api/user-sandbox/hosted/workspaces/${WORKSPACE_ID}/revisions?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY"
```

```text
{
  "revisions": [
    {
      "revision": "bkp_8f2c",
      "kind": "manual",
      "created_at": "2026-11-21T14:00:00Z",
      "size_bytes": 1048576
    },
    {
      "revision": "bkp_7a1d",
      "kind": "automatic",
      "created_at": "2026-11-21T03:00:00Z"
    }
  ]
}
```

## Back up a hosted workspace now

POST /api/user-sandbox/hosted/workspaces/{workspace\_id}/revisions. Backs the disk up now. The vendor limits how often; a second backup too soon answers 429 sandbox\_hosted\_backup\_rate\_limited.

cURL201 response

```curl
curl --fail-with-body -X POST "https://app.telosplatforms.com/api/user-sandbox/hosted/workspaces/${WORKSPACE_ID}/revisions?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY"
```

```text
{
  "revision": "bkp_8f2c",
  "kind": "manual",
  "created_at": "2026-11-21T14:00:00Z",
  "size_bytes": 1048576
}
```

## Restore a hosted workspace backup

POST /api/user-sandbox/hosted/workspaces/{workspace\_id}/revisions/{revision}/restore. Makes a backup the disk again, as the workspace's restore operation. Running processes end, and traffic waits until the runtime answers.

cURL202 response

```curl
curl --fail-with-body -X POST "https://app.telosplatforms.com/api/user-sandbox/hosted/workspaces/${WORKSPACE_ID}/revisions/{revision}/restore?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY"
```

```text
{
  "workspace_id": "c9c5d8c2-e2cd-4b8d-ad60-0065feeb77dc",
  "name": "Build assistant",
  "runtime": "linux",
  "shape": "standard",
  "disk_gb": 12,
  "status": "running",
  "desired": "running",
  "spend_micros": 1400,
  "created_at": "2026-11-18T14:30:00Z",
  "operation": "restore"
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

## Read a hosted image

GET /api/user-sandbox/hosted/images/{image\_id}. One image. With the image\_manage capability, revisions lists every revision, newest first; PATCH a workspace with image\_id and image\_revision to pin one.

cURL200 response

```curl
curl --fail-with-body -X GET "https://app.telosplatforms.com/api/user-sandbox/hosted/images/${IMAGE_ID}?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY"
```

```text
{
  "image_id": "4d6b1f0e-2c3a-4b5d-8e9f-0a1b2c3d4e5f",
  "name": "Support agent",
  "port": 8080,
  "status": "ready",
  "revision": 3,
  "digest": "sha256:abababababababababababababababababababababababababababababababab",
  "revisions": [
    3,
    2,
    1
  ]
}
```

## Delete a hosted image

DELETE /api/user-sandbox/hosted/images/{image\_id}. Removes the image here and in the vendor account. Refused with 409 sandbox\_hosted\_image\_in\_use while a workspace runs it.

cURL

```curl
curl --fail-with-body -X DELETE "https://app.telosplatforms.com/api/user-sandbox/hosted/images/${IMAGE_ID}?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY"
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

## Remove a hosted endpoint

DELETE /api/user-sandbox/hosted/workspaces/{workspace\_id}/endpoints/{port}. Removes the application endpoint for the port. A public endpoint or one with a custom hostname requires a workspace admin.

cURL

```curl
curl --fail-with-body -X DELETE "https://app.telosplatforms.com/api/user-sandbox/hosted/workspaces/${WORKSPACE_ID}/endpoints/8000?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY"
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

POST /api/user-sandbox/hosted/workspaces/{workspace\_id}/endpoints/{port}/access. Open the access URL in a browser. Private links expire after 30 minutes. To open Hermes, use its private port 3737. For Android, use port 6901. On Linux, use port 6080 for the desktop or 6081 for the Firefox-only browser screen; save 6081 as a private endpoint first, because neither screen has a password and neither can be public. ttl\_seconds sets the link's lifetime, from 60 seconds to 7 days (default 30 minutes).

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

## List hosted workspace webhooks

GET /api/user-sandbox/hosted/webhooks. Your webhooks with their last delivery and failure. The secret is shown only when a webhook is created.

cURL200 response

```curl
curl --fail-with-body -X GET "https://app.telosplatforms.com/api/user-sandbox/hosted/webhooks?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY"
```

```text
[
  {
    "webhook_id": "0f1e2d3c-4b5a-4968-8776-655443322110",
    "url": "https://hooks.example.com/telos",
    "events": [
      "sandbox.hosted.status.updated"
    ],
    "created_at": "2026-11-21T12:00:00Z",
    "last_delivery_at": "2026-11-21T14:05:00Z"
  }
]
```

## Add a hosted workspace webhook

POST /api/user-sandbox/hosted/webhooks. Each status change POSTs {type, timestamp, data: {workspace\_id, status, previous\_status, error\_code, name, metadata}}, signed as Standard Webhooks (webhook-id, webhook-timestamp, webhook-signature over id.timestamp.body with the secret). Answer 2xx within 5 seconds; failures are retried with backoff, up to 5 attempts. At most 5 webhooks.

cURL201 response

```curl
curl --fail-with-body -X POST "https://app.telosplatforms.com/api/user-sandbox/hosted/webhooks?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY" -H "Content-Type: application/json" -d '{"url":"https://hooks.example.com/telos"}'
```

```text
{
  "webhook_id": "0f1e2d3c-4b5a-4968-8776-655443322110",
  "url": "https://hooks.example.com/telos",
  "events": [
    "sandbox.hosted.status.updated"
  ],
  "created_at": "2026-11-21T12:00:00Z",
  "secret": "whsec_MfKQ9r8GKYqrTwjUPD8ILPZIo2LaLaSw"
}
```

## Remove a hosted workspace webhook

DELETE /api/user-sandbox/hosted/webhooks/{webhook\_id}. Stops deliveries. Events already queued for it are dropped.

cURL

```curl
curl --fail-with-body -X DELETE "https://app.telosplatforms.com/api/user-sandbox/hosted/webhooks/{webhook_id}?external_user_id=user_123" -H "Authorization: Bearer $TELOS_API_KEY"
```
