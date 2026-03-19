process.env.NODE_ENV = process.env.NODE_ENV || "development";

const net = require("net");
const { startServer } = require("next/dist/server/lib/start-server");

function readArg(name) {
  const idx = process.argv.indexOf(name);
  if (idx === -1) return null;
  const value = process.argv[idx + 1];
  if (!value || value.startsWith("-")) return null;
  return value;
}

const portArg = readArg("--port") ?? readArg("-p");
const portEnv = process.env.PORT;
const portIsExplicit = Boolean(portArg || portEnv);
const port = Number(portArg ?? portEnv ?? 3000);
const hostname = readArg("--hostname") ?? process.env.HOSTNAME ?? "127.0.0.1";

function canListen(portToCheck) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.unref();
    server.on("error", () => resolve(false));
    server.listen(portToCheck, hostname, () => {
      server.close(() => resolve(true));
    });
  });
}

async function findAvailablePort(startPort) {
  const maxAttempts = 20;
  for (let i = 0; i < maxAttempts; i += 1) {
    const candidate = startPort + i;
    // eslint-disable-next-line no-await-in-loop
    const ok = await canListen(candidate);
    if (ok) return candidate;
  }
  throw new Error(`No available port found starting at ${startPort}.`);
}

async function run() {
  if (!Number.isFinite(port) || port <= 0) {
    throw new Error(`Invalid port: ${String(port)}`);
  }

  const resolvedPort = portIsExplicit ? port : await findAvailablePort(port);

  const server = await startServer({
    dir: process.cwd(),
    port: resolvedPort,
    allowRetry: !portIsExplicit,
    isDev: true,
    hostname
  });

  console.log("\n" + "=".repeat(50));
  console.log(`🚀 SERVER IS RUNNING AT: http://${hostname}:${resolvedPort}`);
  console.log("=".repeat(50) + "\n");
}

run().catch((err) => {
  console.error("Failed to start Next.js dev server.", err);
  process.exit(1);
});
