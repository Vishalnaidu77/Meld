import express from "express";
import morgan from "morgan";
import { v7 } from "uuid";
import { createPod } from "./k8s/pod.js";
import { createService } from "./k8s/service.js";
import { setRedisKey } from "./config/redis.js";

const app = express();

app.use(morgan("dev"));
app.use(express.json());

app.get("/api/sandbox/healthz", (req, res) => {
  res.json({ status: "ok" });
});

app.post("/api/sandbox/start", async (req, res) => {
    const sandboxId = v7();
    
    await Promise.all([
        createPod(sandboxId),
        createService(sandboxId),
        setRedisKey(sandboxId)
    ]);

    res.status(201).json({
        message: "Sandbox started successfully",
        sandboxId,
        previewUrl: `http://${sandboxId}.preview.localhost`,
    })
});


export default app;