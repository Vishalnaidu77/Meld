import express from 'express';
import morgan from 'morgan';
import router from './routes/ai.routes.js';

const app = express();
app.use(express.json());
app.use(morgan('dev'));

app.get("/_status/healthz", (req, res) => {
  res.status(200).json({ status: "OK" });
});

app.use("/api/ai", router)

export default app;