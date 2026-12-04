import { Router } from 'express'
import { codeAgent } from '../agents/code.agent.js';

const router = Router()

router.post("/", async (req, res) => {
    const { message, sandboxId } = req.body;

    // Validate the request body
    if (!message || !sandboxId) {
        return res.status(400).json({ error: "Missing required fields: message and sandboxId" });
    }

    const result = await codeAgent.invoke(
        {
            messages: [
                {
                    role: "user",
                    content: message
                }
            ]
        },
        {
            configurable: {
                sandboxId: sandboxId
            },
            recursionLimit: 100
        }
    )

    res.status(200).json({ result: result.message[result.message.length - 1].content });
})  

export default router;