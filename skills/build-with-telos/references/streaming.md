# Streaming a Telos service

New AWS service deployments stream automatically. Use a lightweight 200 health endpoint and run `telos deploy . --health-path /health --wait-stream --json`. Verify the returned deployment ID and `direct_route_verified`. Keep private links secret. This flag waits for a direct route from the checking client. The temporary private resolver buffers responses while the edge propagates. A successful route check does not test the application protocol.

Use `text/event-stream` with one blank line after each SSE message. Flush the first event promptly. Silent direct routes time out after 29 seconds. Require a final marker to detect partial streams. Disable application compression or middleware that collects the whole response. With the AI SDK, use the UI message stream response for useChat, or plain text for a text client. Test arrival timestamps on two intentionally separated messages through HTTPS. Verify the final marker and check for errors in the stream even on HTTP 200.

## Cancellation

A browser abort can leave Lambda running and billable. The runtime ends at 30 seconds. Allow time for startup and cleanup. For longer work, start a job and reconnect using a saved cursor.

Copy [stream-control.mjs](stream-control.mjs) into a Node HTTP service. Pass the signal to all model calls, fetches and other cancellable work. The helper uses a 24 second deadline and listens for a local socket close. Await the entire stream inside the callback.

```js
await withStreamControl(res, async abortSignal => {
  const result = streamText({ model, prompt, abortSignal, maxRetries: 0 })
  const stream = result.toUIMessageStreamResponse()
  res.writeHead(stream.status, Object.fromEntries(stream.headers))
  for await (const bytes of stream.body) res.write(bytes)
}, { isCancelled, timeoutMs: 22000 })
res.end()
```

Use an authenticated Stop action for immediate user control. Store a fresh server-generated run ID with its owner in shared storage. Restrict Stop to the owner, mark the run cancelled, then abort the browser fetch. Include a short expiry for abandoned records. Pass an async `isCancelled(signal)` callback that reads that record and returns true if cancelled or missing. It runs once per second while streaming. Reads cost money. A failed check stops work. Never rely on a process-local map across requests. Omit the callback for deadline-only operation.

Validate Stop from a second connection. Confirm the provider observes the signal, then check a new request succeeds. Avoid retrying partial responses or non-idempotent requests. Back off with jitter on 429. App-wide rate limits span releases and visitors.
