import express from "express";
import morgan from "morgan";
import { createProxyMiddleware } from "http-proxy-middleware";

const app = express();
app.use(morgan("dev"));

app.get("/_status/healthz", (req, res) => {
    res.json({ status: "ok" });
});

const proxy = createProxyMiddleware({
    target: "http://sandbox-service",
    router: (req) => {
        const host = req.headers.host;
        const sandboxId = host.split(".")[0];

        if (!sandboxId) {
            throw new Error("There is no sandboxId in the host header");
        }

        return `http://sandbox-service-${sandboxId}`;
    },
    changeOrigin: true,
    ws: true,
})

const agentProxy = createProxyMiddleware({
    target: "http://sandbox-service",
    router: (req) => {
        const host = req.headers.host;
        const sandboxId = host.split(".")[0];

        if (!sandboxId) {
            throw new Error("There is no sandboxId in the host header");
        }

        return `http://sandbox-service-${sandboxId}:8000`;
    },
    changeOrigin: true,
    ws: true,
})

// Proxy requests to the sandbox server
app.use((req, res, next) => {
    const host = req.headers.host;

    if(host.split(".")[1] === 'agent'){
        return agentProxy(req, res, next);
    } else {
        return proxy(req, res, next);
    }
});

export default app;