import { Router } from 'express'
import { authenticateToken } from '../middlewares/auth.middleware.js';
import Project from '../models/sandbox.model.js';
import { createProject, getProjects, startSandbox } from '../controllers/sandbox.controller.js';

const router = Router();

router.post("/project", authenticateToken, createProject);

router.post("/start", authenticateToken, startSandbox);

router.get("/projects", authenticateToken, getProjects);

export default router;