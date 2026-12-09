import express from "express";
import morgan from "morgan";
import router from "./routes/sandbox.routes.js";
import cookieParser from "cookie-parser";

const app = express();

app.use(morgan("dev"));
app.use(express.json());
app.use(cookieParser())

app.get("/api/sandbox/healthz", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/sandbox", router);

export default app;