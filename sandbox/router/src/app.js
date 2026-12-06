import express from "express";
import morgan from "morgan";
import { createProxyMiddleware } from "http-proxy-middleware";
import { createServer } from "http";

const app = express();
app.use(morgan("dev"));

// 1. Healthz FIRST
app.get("/_status/healthz", (req, res) => {
  res.json({ status: "ok" });
});

const parseHost = (req) => {
  const hostname = (req.headers.host || "").split(":")[0]; // strip port
  const [sandboxId, kind] = hostname.split(".");
  return { sandboxId, kind };
};

const proxy = createProxyMiddleware({
  target: "http://sandbox-service",
  router: (req) => {
    const { sandboxId } = parseHost(req);
    return `http://sandbox-service-${sandboxId}`;
  },
  changeOrigin: true,
  ws: true,
});

const agentProxy = createProxyMiddleware({
  target: "http://sandbox-service",
  router: (req) => {
    const { sandboxId } = parseHost(req);
    return `http://sandbox-service-${sandboxId}:8000`;
  },
  changeOrigin: true,
  ws: true,
});

const pickProxy = (req) =>
  parseHost(req).kind === "agent" ? agentProxy : proxy;

// 2. Validate host, then proxy
app.use((req, res, next) => {
  const { sandboxId, kind } = parseHost(req);
  if (!sandboxId || !["preview", "agent"].includes(kind)) {
    return res.status(400).json({ error: "Invalid host" });
  }
  return pickProxy(req)(req, res, next);
});

const server = createServer(app);

server.on("upgrade", (req, socket, head) => {
  const { sandboxId, kind } = parseHost(req);
  if (!sandboxId || !["preview", "agent"].includes(kind)) {
    socket.destroy();
    return;
  }
  pickProxy(req).upgrade(req, socket, head);
});

export default server;