<!-- Generated from apiFrontEnd/src/docs. Do not edit; run npm run skills:bundle in apiFrontEnd. -->

# Use Telos as your MCP gateway

Give your AI clients one MCP URL for all of your connected MCP servers. Telos handles sign-in to each server, applies a policy per API key, and logs every call.

Source: [/docs/mcp-gateway](https://app.telosplatforms.com/docs/mcp-gateway).

## One URL for every connected server

Connect MCP servers once in Telos, then point Claude, Cursor or another MCP client at the Telos MCP URL. The client sees the tools of your connected servers through that one URL and authenticates with a Telos API key. Telos keeps the sign-in to each connected account, so the client never holds those credentials.

Telos MCP URL

```text
https://app.telosplatforms.com/v1/tools/mcp
```

- Central auth: each client uses one Telos API key instead of a credential for every server.
- Per-key policy: limit a key to selected servers and tools, and cap its calls per minute.
- Call log: see every call made through the URL, by server, tool and key.
- Data scanning: detect, redact or block personal data in tool calls, per key.
- Webhooks: stream call metadata and policy changes to your SIEM or monitoring.

[Connect accounts and MCP servers](integrations.md)

## Create a key for each client

[Create an API key (opens in a new tab)](https://app.telosplatforms.com/platform/api-keys)

Open Platform → API keys and create a key with tools:read. Add tools:write:delegated only if the client should run write tools; it requires tools:read. Use one key per client so you can restrict, rotate or revoke each one on its own. The full key is shown only once, when you create it.

| Scope                   | What it allows                                                                                                                        |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `tools:read`            | Read your Telos workspace and connected accounts through MCP. Writes and unclassified operations are excluded.                        |
| `tools:write:delegated` | Run enabled MCP write actions under your client’s own permissions. Its agent may act without individual prompts. Requires tools:read. |

[Open API key manager](https://app.telosplatforms.com/platform/api-keys)[Read the Authentication guide](authentication.md)

## Connect Claude Code

Add the URL as a remote HTTP server and send the key in the Authorization header. --scope user makes the server available in all your projects. Run claude mcp list, or /mcp inside a session, to check that it connects. If Telos harness setup already added a telos-web server at this URL, give the gateway a different name or remove telos-web, so the agent does not see the same tools twice.

Shell

```shell
export TELOS_API_KEY="<YOUR_TELOS_API_KEY>"
claude mcp add --transport http --scope user telos-gateway https://app.telosplatforms.com/v1/tools/mcp \
  --header "Authorization: Bearer $TELOS_API_KEY"
claude mcp list
```

## Connect the Claude apps

In Claude on the web or desktop, open Customize → Connectors, select + Add, then Add custom connector. Enter the Telos MCP URL and select Continue. Under Sign-in method, choose API key, paste your Telos key, choose Authorization: Bearer under Send as, then select Add. To use it in a conversation, select + in the chat, choose Connectors, and turn it on.

Warning: Organization connectors share one key

On Team and Enterprise plans an organization owner adds custom connectors for everyone, and everyone who uses an API-key connector reaches the server with the same key. A Telos key belongs to one person, so every member would reach that person’s connected accounts. Use a key with a narrow policy, or add the connector on an individual plan.

## Connect Cursor

Add the server to \~/.cursor/mcp.json for all projects, or to .cursor/mcp.json in one project. Cursor substitutes ${env:NAME} in url and headers, so the key can stay in an environment variable instead of the file. Your MCP servers are listed on the Customize page, where you can turn each one on or off. If the server does not connect, open the Output panel and select MCP Logs.

JSON

```json
{
  "mcpServers": {
    "telos-gateway": {
      "url": "https://app.telosplatforms.com/v1/tools/mcp",
      "headers": {
        "Authorization": "Bearer ${env:TELOS_API_KEY}"
      }
    }
  }
}
```

## Connect ChatGPT and other OAuth clients

ChatGPT signs in with OAuth instead of a key. Where your ChatGPT plan or workspace allows custom connectors, add one with the Telos MCP URL and choose OAuth. ChatGPT opens a Telos sign-in page that shows what it asks for: your connected servers’ tools, delegated write actions and memory import. Untick any server ChatGPT should not reach, then select Authorize. Other clients that only support OAuth connect the same way.

- The grant is a key like any other: the MCP access card, scanning, call log and webhooks all apply to it. Find it under Platform → API keys → OAuth connections.
- If you untick a server, servers you connect later stay off for this client until you allow them on its MCP access card.
- Tools that need your approval in Telos still need it, whichever client calls them.
- The grant lasts 90 days. ChatGPT then asks you to sign in to Telos again.

## Restrict what a key can reach

Open the key in Platform → API keys and use the MCP access card. Apps that signed in with OAuth, such as ChatGPT, are under OAuth connections and use the same card. A key without restrictions can reach every connected server.

- Servers and tools: choose All connected servers, or Only selected servers and tools. A tool is allowed when its server is selected or the tool itself is selected. A tool that a server adds later is allowed only if the whole server is selected.
- Calls per minute: set a limit from 1 to 120. Every user is already limited to 120 requests a minute on this URL, so a higher key limit would never apply.
- Write tools: to stop a client from running write tools, remove tools:write:delegated from the key.
- Preview: before you save, see how many calls from the last 7 days the new policy would have blocked.

Note: Some keys cannot take a policy

A policy cannot be set on a key that also holds assistant:write, automations:write or credentials:issue. Those scopes reach connected accounts outside the MCP URL, so the policy could not hold. Remove those scopes first, or create a separate key for the client.

[Open API key manager](https://app.telosplatforms.com/platform/api-keys)

## Scan calls for personal data

In the same MCP access card, turn on scanning for a key. Telos checks tool arguments before a call runs and tool results before they reach the client, for email addresses, card numbers, US Social Security numbers, IBANs and phone numbers. Nothing that matches is stored: the log records only which kinds of data were found.

| Mode   | Arguments                                                   | Results                                                                                                                                      |
| ------ | ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Detect | The call runs unchanged; the log shows what was found.      | The result is returned unchanged; the log shows what was found.                                                                              |
| Redact | Not available: Telos never changes what a client asked for. | Matches are masked in the text and structured content the client receives.                                                                   |
| Block  | The call does not run. The client gets blocked\_by\_scan.   | The tool has already run, but its result is withheld. The client gets blocked\_by\_scan with executed: true, so it should not retry a write. |

Note: Start with Detect

An order number or ID can look like a phone or card number. Run Detect for a while and check the Scan column in MCP activity before you switch a key to Redact or Block. If masking would break a tool’s declared output format, Telos blocks the result instead.

## Review MCP activity

Platform → Connectors shows MCP activity: every call made through the Telos MCP URL, with its time, server, tool, key, result, duration and request ID. Filter by time range, key and server, and break calls down by tool, server or key. Telos never stores the arguments or results of these calls.

- Each tool result includes its request ID in \_meta as telos/requestId. Match it to a row in the log when you investigate a call.
- Share the request ID, not the arguments or results, when you ask for support.
- The Scan column shows the kinds of data a scan found, and whether the call was blocked.
- Calls are kept for 90 days by default. To keep them from 7 to 365 days, pick a value in Keep calls for under MCP activity, or PUT /api/developer/mcp-log-retention with {"days": 30}. Shortening it deletes older calls within the hour.

[Open Connectors](https://app.telosplatforms.com/platform/connectors)

## Send activity to your SIEM

Under Webhooks in Platform → Connectors, add an HTTPS endpoint and choose its events. Telos sends each event as a signed POST using the Standard Webhooks format. The signing secret is shown once, when you add the endpoint.

Python

```python
import base64, hashlib, hmac, time

def verify(secret: str, headers: dict, body: bytes) -> bool:
    key = base64.b64decode(secret.removeprefix("whsec_"))
    signed = f"{headers['webhook-id']}.{headers['webhook-timestamp']}.".encode() + body
    expected = base64.b64encode(hmac.new(key, signed, hashlib.sha256).digest()).decode()
    fresh = abs(time.time() - int(headers["webhook-timestamp"])) < 300
    return fresh and any(
        hmac.compare_digest(part.split(",", 1)[1], expected)
        for part in headers["webhook-signature"].split() if part.startswith("v1,"))
```

- Verify each delivery: compute HMAC-SHA256 over webhook-id, webhook-timestamp and the raw body, joined by dots, with the base64-decoded part of the secret after whsec\_. Compare it to the v1 value in webhook-signature, and reject old timestamps.
- Events carry metadata only, never tool arguments or results.
- Each delivery is attempted up to 5 times, and deliveries can arrive out of order or more than once. Deduplicate on webhook-id and sort by data.created\_at.
- Splunk HEC, Datadog and other receivers that authenticate with a token: add the auth header, for example Authorization with the value Splunk \<token>. Its value is stored encrypted and never shown again.
- After 20 failed deliveries in a row an endpoint is disabled. Fix it, then enable it again; Send test checks it without waiting for a call.

| Event                    | Sent when                                                             | data                                                                                                                |
| ------------------------ | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `mcp.gateway.call`       | A call through the Telos MCP URL is logged.                           | request\_id, key\_id, connection\_id, tool\_id, server, tool, error\_code, scan\_findings, latency\_ms, created\_at |
| `mcp.key.policy_changed` | A key’s MCP access policy changes, or carries over to a reissued key. | key\_id, previous, policy, source, replaced\_key\_id                                                                |

[Open Connectors](https://app.telosplatforms.com/platform/connectors)

## Errors a client may see

A refused or failed call comes back as a tool error with an error\_code.

| error\_code                  | Meaning and fix                                                                                                                                                                        |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tool_blocked_by_key_policy` | The key’s MCP access policy does not include this tool. Add the tool or its server to the key’s policy.                                                                                |
| `key_rate_limited`           | The key went over its calls per minute. Retry after the minute, or raise the key’s limit.                                                                                              |
| `blocked_by_scan`            | The key’s scan found personal data. phase says whether the arguments or the result matched; executed: true means the tool already ran. Remove the data, or change the key’s scan mode. |
| `connector_auth_required`    | The connected account needs attention. Reconnect it in Platform → Connectors, then retry.                                                                                              |

## What a key policy covers

The MCP access policy covers tools from your connected MCP servers only.

- Built-in Telos tools on the same URL are governed by the key’s scopes, not by its MCP access policy, and are not scanned.
- Some tools, such as connector search, can still show the names of servers the policy excludes. They do not give access to those servers’ data.
