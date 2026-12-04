import 'dotenv/config';

if (!process.env.OPENROUTER_API_KEY) {
    throw new Error('OPENROUTER_API_KEY is not defined in the environment variables.');
}

const CONFIG = {
    OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY,
}

export default CONFIG;