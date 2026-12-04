import { ChatOpenRouter } from '@langchain/openrouter'
import CONFIG from '../config/config.js'
import { createAgent } from 'langchain'
import { listFiles, readFiles, updateFiles } from './tools.js'

const model = new ChatOpenRouter({
    model: "nvidia/nemotron-3-ultra-550b-a55b:free",
    apiKey: CONFIG.OPENROUTER_API_KEY,
})

const codeAgent = createAgent({
    tools: [listFiles, readFiles, updateFiles],
    model: model,
});

const result = await codeAgent.invoke({
    messages: [
        {
            role: "user",
            content: "Create a simple landing page of a new startup."
        }
    ]
}, {
    recursionLimit: 100
}).then((result) => {
    console.log("Agent Result:", result.messages[result.messages.length - 1].content);
}).catch((error) => {
    console.error("Agent Error:", error);
});