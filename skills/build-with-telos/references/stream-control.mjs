// Node HTTP. Pass the signal to the model and every upstream fetch.
// Await the entire stream inside work(). A proxy can hide a browser disconnect.
// Optional isCancelled must consult authenticated shared state, not process memory.
export async function withStreamControl(response, work, {isCancelled, timeoutMs = 24000} = {}) {
  if (!Number.isInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 25000) {
    throw new RangeError('Use a stream deadline between 1 and 25000 ms')
  }
  const controller = new AbortController()
  const {signal} = controller
  const stop = () => controller.abort()
  const deadline = setTimeout(stop, timeoutMs)
  let timer
  let done = false
  async function poll() {
    try {
      if (await isCancelled(signal)) return stop()
    } catch {
      // Bound spend if the cancellation store becomes unavailable.
      return stop()
    }
    if (!done && !signal.aborted) timer = setTimeout(poll, 1000)
  }
  response.once('close', stop)
  try {
    if (response.destroyed) stop()
    signal.throwIfAborted()
    if (isCancelled) timer = setTimeout(poll, 1000)
    return await work(signal)
  } finally {
    done = true
    clearTimeout(timer)
    clearTimeout(deadline)
    response.off('close', stop)
    stop()
  }
}
