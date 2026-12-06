import { Router } from 'express'
import { codeAgent } from '../agents/code.agent.js';

const router = Router()

router.post("/invoke", async (req, res) => {
    try {
        const { message, sandboxId } = req.body;

        res.writeHead(200, {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive'
        })
        res.flushHeaders()
    
        // Validate the request body
        if (!message || !sandboxId) {
            return res.status(400).json({ error: "Missing required fields: message and sandboxId" });
        }
    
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
                streamMode: "custom"
            }
        )

        for await (const chunk of result) {
            console.log(chunk);
            res.write(`data: ${chunk}\n\n`);
        }
    
        res.status(200).json({ result: result.message });
    } catch (err) {
        throw new Error(`Error invoking code agent: ${err.message}`);
    }   
})  

export default router;