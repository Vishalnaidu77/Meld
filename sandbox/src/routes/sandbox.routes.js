import { Router } from "express";
import { startSandbox } from "../controllers/sandbox.controller.js";

const router = Router();

router.get("/health", (req, res) => {
    res.json({ message: "Sandbox API is healthy" });
});

router.post("/start", startSandbox);

export default router;