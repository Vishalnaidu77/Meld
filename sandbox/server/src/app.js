import express from "express";
import morgan from "morgan";
import router from "./routes/sandbox.routes.js";

const app = express();

app.use(morgan("dev"));
app.use(express.json());

app.get("/api/sandbox/healthz", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/sandbox", router);

export default app;