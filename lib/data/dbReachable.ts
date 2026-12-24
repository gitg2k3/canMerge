// Lightweight TCP reachability probe for local development/build when Docker Postgres is stopped.
let offlineUntil = 0;
let warned = false;

export async function isDevDbReachable(): Promise<boolean> {
  const uri = process.env.DATABASE_URI;
  if (!uri) return false;
  if (process.env.CI) return true;

  let host = "127.0.0.1";
  let port = 5432;
  try {
    const parsed = new URL(uri);
    host = parsed.hostname || host;
    port = parsed.port ? Number(parsed.port) : port;
  } catch {
    return true;
  }

  const isLocal = host === "localhost" || host === "127.0.0.1" || host === "::1";
  if (process.env.NODE_ENV === "production" && !isLocal) return true;
  if (Date.now() < offlineUntil) return false;

  const net = await import("node:net");
  const ok = await new Promise<boolean>((resolve) => {
    const socket = net.createConnection({ host, port });
    const done = (result: boolean) => {
      socket.removeAllListeners();
      socket.destroy();
      resolve(result);
    };
    socket.setTimeout(350);
    socket.once("connect", () => done(true));
    socket.once("timeout", () => done(false));
    socket.once("error", () => done(false));
  });

  if (!ok) {
    offlineUntil = Date.now() + 15_000;
    if (!warned) {
      warned = true;
      console.warn(`[canMerge] Postgres at ${host}:${port} is offline; using local fixture data.`);
    }
  }
  return ok;
}
