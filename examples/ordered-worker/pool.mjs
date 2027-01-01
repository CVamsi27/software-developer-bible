// One event loop. Each live key is either running or in ready exactly once.
export function keyedPool({ parallel, capacity }) {
  for (const n of [parallel, capacity]) {
    if (!Number.isSafeInteger(n) || n < 1) throw new RangeError("expected a positive limit");
  }
  const queues = new Map();
  const ready = [];
  const drained = Promise.withResolvers();
  let active = 0;
  let pending = 0; // includes running jobs
  let closed = false;

  function submit(key, task) {
    if (closed) return Promise.reject(new Error("pool closed"));
    if (pending === capacity) return Promise.reject(new Error("pool full"));
    if (typeof task !== "function") return Promise.reject(new TypeError("expected a task"));
    if (!queues.has(key)) {
      queues.set(key, []);
      ready.push(key);
    }
    const result = Promise.withResolvers();
    queues.get(key).push({ task, result });
    pending++;
    dispatch();
    return result.promise;
  }

  function dispatch() {
    while (active < parallel && ready.length) {
      const key = ready.shift();
      active++;
      void run(key, queues.get(key));
    }
    if (closed && pending === 0) drained.resolve();
  }

  async function run(key, queue) {
    const { task, result } = queue.shift();
    try {
      // Start on a later turn of the microtask queue so even a synchronous
      // throw cannot recurse through a long backlog of failing jobs.
      result.resolve(await Promise.resolve().then(task));
    } catch (error) {
      result.reject(error);
    } finally {
      active--;
      pending--;
      if (queue.length) ready.push(key);
      else queues.delete(key);
      dispatch();
    }
  }

  function close() {
    closed = true;
    dispatch();
    return drained.promise;
  }

  return { submit, close };
}
