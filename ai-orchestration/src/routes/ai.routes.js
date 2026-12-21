import { Router } from 'express'
import { codeAgent } from '../agents/code.agent.js';

const router = Router()

router.post("/invoke", async (req, res) => {
    const { message, sandboxId } = req.body ?? {};

    if (!message || !sandboxId) {
        return res.status(400).json({ error: "Missing required fields: message and sandboxId" });
    }

    let heartbeat;

    try {
        let finalResponse = "";

        res.writeHead(200, {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive'
        })
        res.flushHeaders()

        // Keeps the connection active while the model is silent
        heartbeat = setInterval(() => {
            if (!res.writableEnded && !res.destroyed) res.write(": ping\n\n");
        }, 10000);

        const result = await codeAgent.stream(
            {
                messages: [
                    {
                        role: "user",
                        content: message
                    }
                ]
            },
            {
                context: { sandboxId },
                recursionLimit: 100,
                streamMode: ["custom", "updates"]
            }
        )

        for await (const [mode, chunk] of result) {
            if (mode === "custom") {
                console.log(chunk);
                res.write(`data: ${chunk}\n\n`);
                continue;
            }

            if (mode === "updates") {
                for (const [nodeName, update] of Object.entries(chunk ?? {})) {
                    if (nodeName !== "model") continue;

                    const message = update?.messages?.at(-1);
                    if (message?.type !== "ai" || message.tool_calls?.length) continue;

                    const content = message.content;
                    finalResponse = typeof content === "string"
                        ? content
                        : Array.isArray(content)
                            ? content.map((part) => typeof part === "string" ? part : part?.text ?? "").join("")
                            : "";
                }
            }
        }

        if (finalResponse) {
            res.write(`event: final\ndata: ${JSON.stringify({ message: finalResponse })}\n\n`);
        }

        // Finish the SSE stream so the browser can leave its working state.
        res.write('data: [DONE]\n\n');
        res.end();
    } catch (err) {
        console.error(`Error invoking code agent: ${err.message}`);
        if (!res.destroyed) {
            if (res.headersSent) {
                res.write(`event: error\ndata: ${JSON.stringify({ error: err.message })}\n\n`);
                res.end();
            } else {
                res.status(500).json({ error: "Error invoking code agent." });
            }
        }
    } finally {
        clearInterval(heartbeat);
    }
})

export default router;