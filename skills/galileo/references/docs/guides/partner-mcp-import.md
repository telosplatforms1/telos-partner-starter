<!-- Generated from apiFrontEnd/src/docs. Do not edit; run npm run skills:bundle in apiFrontEnd. -->

# Import memories through your MCP

Let people send available memories from their existing agents through your MCP into their personal Telos account. Telos includes relevant memories during separately authorized inference.

Source: [/docs/partner-mcp-import](https://app.telosplatforms.com/docs/partner-mcp-import).

## From an existing agent to personal Telos memory

The user explicitly requests a save in their existing assistant. Your MCP forwards the supplied text to Telos using that person’s import connection. Telos queues ingestion and exposes processing status. Your app later sends normal inference requests using its separate user-bound inference connection. Your server handles the imported text in transit.

- Imports remain personal and work with automatic learning off; importing does not enable future capture.
- The source agent can send only context it can access. This is not a guaranteed export of every private memory or transcript. Source labels are unverified provenance.
- The partner MCP needs no new ingestion API. Reuse the hosted Telos MCP and authoritative tool catalog.

## Connect your MCP to the Telos endpoint

Set TELOS\_API\_URL to the Telos API origin, without /v1 or an MCP path. Use https\://api.telosplatforms.com for the hosted API or http\://localhost:8000 for local development. The assistant connects to your partner MCP; your server connects to Telos using the linked person’s import token.

- app.mjs constructs the downstream MCP URL from TELOS\_API\_URL. relay.mjs opens an MCP client to that endpoint, discovers its authoritative tools and forwards the calls.
- Keep the partner URL, Telos transport URL and advertised OAuth resource distinct. Resource metadata supplies the OAuth audience; use it unchanged even when your local backend advertises a public development tunnel.
- Before using a hosted Telos origin, verify discovery returns JSON rather than an HTML 200 response, then verify authenticated MCP calls. Use https\://api.telosplatforms.com/v1/tools/mcp as the hosted Telos MCP endpoint. The app domain also forwards discovery to the API; the advertised OAuth resource remains the API URL.

| Connection                        | Endpoint                                   | Credential                                                              |
| --------------------------------- | ------------------------------------------ | ----------------------------------------------------------------------- |
| Assistant → partner MCP           | http\://127.0.0.1:3000/mcp                 | Partner demo credential (your existing MCP auth when hosted)            |
| Partner MCP → Telos MCP           | http\://localhost:8000/v1/tools/mcp        | Linked person’s memory:import token                                     |
| Partner backend → Telos inference | http\://localhost:8000/v1/chat/completions | Separate inference:write connection for the same person; memory enabled |

## Run the partner example

The reference assumes you already authenticate your MCP users. Its local demo has two independently authenticated users, connection status, and connect/reconnect/disconnect controls.

bash

```bash
cd examples/partner-mcp-import
npm ci
cp .env.example .env
# Fill TELOS_API_URL, TELOS_CLIENT_ID, SESSION_SECRET, DEMO_A_TOKEN, DEMO_B_TOKEN.
# Add TELOS_CLIENT_SECRET only for a confidential registration.
npm start
# Open http://127.0.0.1:3000; authenticate with one demo credential.
```

- Register the exact callback http\://127.0.0.1:3000/telos/callback in Platform → API keys → OAuth apps; allow memory:import.
- Generate each demo secret independently using the command in .env.example. The local demo is for local MCP clients. Hosted assistants need your existing authenticated, HTTPS partner MCP.
- Replace demo authentication and in-memory session/grant storage with your existing production systems.

[Reference source and README](https://github.com/telosplatforms1/telos1/tree/main/examples/partner-mcp-import)

## Link each partner user to Telos

Use Authorization Code + S256 PKCE, not the retired Auth0 Context API. The sample discovers the MCP resource at GET /.well-known/oauth-protected-resource/v1/tools/mcp. Bind state, verifier, resource, scope, callback, installation and expiry to the initiating partner session; atomically consume the transaction before exchanging the code. The single-process demo uses synchronous take/delete; hosted deployments need an atomic consume in shared storage.

jsonbash

```json
{
  "access_token": "<opaque bearer token stored on your server>",
  "token_type": "Bearer",
  "expires_in": 7776000,
  "scope": "memory:import",
  "installation_id": "4c249fb7-7784-4665-9bec-50388ef69021"
}
```

```bash
# Redirect to Telos after authenticating the partner user:
$TELOS_API_URL/api/oauth/authorize?response_type=code&client_id=$CLIENT_ID
  &redirect_uri=http%3A%2F%2F127.0.0.1%3A3000%2Ftelos%2Fcallback
  &scope=memory%3Aimport&resource=$ENCODED_MCP_RESOURCE
  &installation_id=$IMPORT_INSTALLATION_ID&state=$STATE
  &code_challenge=$CHALLENGE&code_challenge_method=S256

# Exchange once on your backend after validating state and session:
curl --fail-with-body "$TELOS_API_URL/api/oauth/token" \
  -d grant_type=authorization_code -d client_id="$CLIENT_ID" \
  --data-urlencode redirect_uri=http://127.0.0.1:3000/telos/callback \
  --data-urlencode resource="$MCP_RESOURCE" -d installation_id="$IMPORT_INSTALLATION_ID" \
  -d code="$CODE" -d code_verifier="$VERIFIER"
# Confidential registrations also send client_secret.
```

- The exchange returns access\_token, token\_type, expires\_in, scope and installation\_id. Keep tokens on your backend; honor returned expiry. No refresh tokens are supported.
- Use a stable, separate import installation ID. Reauthorization replaces only that installation and must not revoke your inference connection.
- MCP-bound import tokens cannot call inference or /v1/me. Telos resolves the token owner. Never take destination identity from a tool argument.

[Identity and OAuth guide](../developers/users.md#connect-with-telos)

## Expose the authoritative import tools

Authenticate the incoming partner MCP request first. Load only that app user’s Telos import grant, then call handleMcp from relay.mjs. The example checks that the connection has only memory:import. Incoming partner tokens and downstream Telos tokens are separate credentials.

javascript

```javascript
import { handleMcp } from './relay.mjs';

const TELOS_MCP_URL = new URL('/v1/tools/mcp', process.env.TELOS_API_URL).href;

// Inside your existing authenticated MCP route:
const appUser = await authenticatePartnerRequest(req);
const grant = await loadImportGrant(appUser.id);
await handleMcp(req, res, { grant, endpoint: TELOS_MCP_URL, partnerTools });
// grant = { access_token, expiresAt }; expiresAt is milliseconds since epoch.
// partnerTools = [{ definition: standardMcpToolDescriptor, call: asyncFunction }].
```

- Use a fixed trusted Telos endpoint. The relay fetches tools/list, including schemas, descriptions and write annotations; it does not maintain copied schemas or aliases.
- Tool name collisions fail combined discovery. Partner-owned tools execute independently of Telos. When Telos is unavailable, discovery retains partner tools with a typed notice in \_meta.telos; Telos calls retain their errors. Arguments, content, structuredContent and isError are preserved.
- Missing, expired or revoked links return telos\_connection\_required. Connect or reconnect through the partner app, then refresh discovery.

## Submit and inspect processing

Configure a local MCP client for http\://127.0.0.1:3000/mcp with Authorization: Bearer \<demo credential>. Use the standard SDK to discover tools and submit available context.

javascript

```javascript
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
const client = new Client({ name: 'partner-import-test', version: '1.0.0' });
await client.connect(new StreamableHTTPClientTransport(new URL(process.env.PARTNER_MCP_URL), {
  requestInit: { headers: { Authorization: `Bearer ${process.env.PARTNER_TOKEN}` } },
}));
console.log(await client.listTools()); // authoritative names, schemas and limits
const submitted = await client.callTool({ name: 'import_context', arguments: {
  content: 'I prefer concise answers and explicit next steps.',
  title: 'Response preferences', source_label: 'Assistant-provided context',
} });
console.log(submitted);
const status = await client.callTool({ name: 'get_context_import',
  arguments: { run_id: submitted.structuredContent.run_id } });
console.log(status);
await client.close();
```

- Queued means durably accepted, not extracted. Poll the returned run ID until completed or failed; retain its management URL. Identical-content retries reuse the existing source/run without replacing metadata.
- Never silently clip or summarize selected content to fit a limit. Read maxLength from discovery. For supported local text collections use the inventory and exact-part workflow.
- Local file discovery and helper execution belong to the source agent, not your server. Report unsupported, unreadable and excluded files. A web-only assistant cannot automatically discover local directories.

Note: Sample user prompt

Save the memories and response preferences available to you into my personal Telos account. Report what you sent and check processing.

## Benefit through inference

Use the same consenting person’s separately authorized inference connection for normal model calls. To retrieve relevant saved context, include memory\_enabled set to true on the inference request and enable memory on that connection. Import authorization does not grant inference access or change retrieval and automatic-learning settings.

- Read X-Telos-Context on inference responses to distinguish applied, empty, disabled and degraded retrieval.
- Local disconnect removes the partner’s stored token. Revocation stops the grant. Deleting an imported source in Telos Context settings retracts its indexed content and derived evidence. These are separate actions.
- Compatibility: SDK transport and native Codex tests use synthetic context. They do not prove that every assistant exposes its complete remembered context; untested GUI clients remain unverified.

[Inference API](inference-api.md)

## Response contract and troubleshooting

Submission and status return equivalent JSON through MCP text content and structuredContent. Import is a write; status inspection is a read. Preserve tool errors and protocol errors. Retry identical submissions after uncertain transport outcomes; do not replay OAuth code exchanges.

Status responseDuplicate response

```text
{
  "content": [
    {
      "type": "text",
      "text": "{\"id\": \"222f1e7a-d626-4ea7-a10d-d7c25665776b\", \"source_id\": \"230fe056-ef22-43a9-ba77-3ae8ae5e854c\", \"provider\": \"external\", \"status\": \"completed\", \"phase\": \"completed\", \"warnings\": [], \"errors\": [], \"stats\": {\"conversation_count\": 0, \"document_count\": 1, \"skipped_conversation_count\": 0, \"memory_item_count\": 0, \"memory_candidate_count\": 0}, \"started_at\": \"2026-11-06T22:45:59.695174+00:00\", \"finished_at\": \"2026-11-06T22:46:15.535781+00:00\", \"created_at\": \"2026-11-06T22:45:58.711315+00:00\", \"updated_at\": \"2026-11-06T22:46:15.537481+00:00\", \"run_id\": \"222f1e7a-d626-4ea7-a10d-d7c25665776b\", \"url\": \"http://localhost:8080/settings?section=context\"}"
    }
  ],
  "structuredContent": {
    "id": "222f1e7a-d626-4ea7-a10d-d7c25665776b",
    "source_id": "230fe056-ef22-43a9-ba77-3ae8ae5e854c",
    "provider": "external",
    "status": "completed",
    "phase": "completed",
    "warnings": [],
    "errors": [],
    "stats": {
      "conversation_count": 0,
      "document_count": 1,
      "skipped_conversation_count": 0,
      "memory_item_count": 0,
      "memory_candidate_count": 0
    },
    "started_at": "2026-11-06T22:45:59.695174+00:00",
    "finished_at": "2026-11-06T22:46:15.535781+00:00",
    "created_at": "2026-11-06T22:45:58.711315+00:00",
    "updated_at": "2026-11-06T22:46:15.537481+00:00",
    "run_id": "222f1e7a-d626-4ea7-a10d-d7c25665776b",
    "url": "http://localhost:8080/settings?section=context"
  },
  "isError": false
}
```

```text
{
  "content": [
    {
      "type": "text",
      "text": "{\"id\": \"222f1e7a-d626-4ea7-a10d-d7c25665776b\", \"source_id\": \"230fe056-ef22-43a9-ba77-3ae8ae5e854c\", \"provider\": \"external\", \"status\": \"completed\", \"phase\": \"completed\", \"warnings\": [], \"errors\": [], \"stats\": {\"conversation_count\": 0, \"document_count\": 1, \"skipped_conversation_count\": 0, \"memory_item_count\": 0, \"memory_candidate_count\": 0}, \"started_at\": \"2026-11-06T22:45:59.695174+00:00\", \"finished_at\": \"2026-11-06T22:46:15.535781+00:00\", \"created_at\": \"2026-11-06T22:45:58.711315+00:00\", \"updated_at\": \"2026-11-06T22:46:15.537481+00:00\", \"run_id\": \"222f1e7a-d626-4ea7-a10d-d7c25665776b\", \"url\": \"http://localhost:8080/settings?section=context\", \"duplicate\": true}"
    }
  ],
  "structuredContent": {
    "id": "222f1e7a-d626-4ea7-a10d-d7c25665776b",
    "source_id": "230fe056-ef22-43a9-ba77-3ae8ae5e854c",
    "provider": "external",
    "status": "completed",
    "phase": "completed",
    "warnings": [],
    "errors": [],
    "stats": {
      "conversation_count": 0,
      "document_count": 1,
      "skipped_conversation_count": 0,
      "memory_item_count": 0,
      "memory_candidate_count": 0
    },
    "started_at": "2026-11-06T22:45:59.695174+00:00",
    "finished_at": "2026-11-06T22:46:15.535781+00:00",
    "created_at": "2026-11-06T22:45:58.711315+00:00",
    "updated_at": "2026-11-06T22:46:15.537481+00:00",
    "run_id": "222f1e7a-d626-4ea7-a10d-d7c25665776b",
    "url": "http://localhost:8080/settings?section=context",
    "duplicate": true
  },
  "isError": false
}
```

- Fresh queued responses currently include unset timestamps as JSON null. Completed examples below use populated timestamps captured from live acceptance.
- API follow-up: consider omitting unset optional timestamps in POST /v1/tools/mcp import/status serialization and aligning client types/tests. This guide and relay preserve the current response contract.
- Authentication failure: reconnect the affected import installation. Invalid arguments: follow the discovered schema; identity fields are prohibited. Processing failure: inspect errors and the management link.
