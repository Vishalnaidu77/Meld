import express from "express";
import morgan from "morgan";
import { v7 } from "uuid";

const app = express();

app.use(morgan("dev"));
app.use(express.json());

app.get("/api/sandbox/healthz", (req, res) => {
  res.json({ status: "ok" });
});

app.post("/api/sandbox/start", (req, res) => {
    const sandboxId = v7();
    

});


export default app;