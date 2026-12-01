import express from "express";
import morgan from "morgan";
import { createProxyMiddleware } from "http-proxy-middleware";

const app = express();
app.use(morgan("dev"));

app.get("/_status/healthz", (req, res) => {
    res.json({ status: "ok" });
});

const proxies = {};

function getProxy(sandboxId){

    const target = `http://sandbox-service-${sandboxId}`;

    if(!proxies[ sandboxId ]){
        proxies[ sandboxId ] = createProxyMiddleware({
            target,
            changeOrigin: true,
            ws: true,
        })
    }
    return proxies[ sandboxId ];
}

// Proxy requests to the sandbox server
app.use((req, res, next) => {
    const host = req.headers.host;
    const sandboxId = host.split(".")[0]; // Extract sandboxId from the subdomain

    if (!sandboxId) {
        return res.status(400).json({ error: "Invalid host" });
    }

    return getProxy(sandboxId)(req, res, next);
})

export default app;