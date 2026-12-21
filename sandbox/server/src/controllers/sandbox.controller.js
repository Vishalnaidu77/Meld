import { createPod } from '../k8s/pod.js';
import { createService } from '../k8s/service.js';
import { setRedisKey } from '../config/redis.js';
import { v7 } from 'uuid';
import Project from '../models/sandbox.model.js';

export async function createProject(req, res) {
    try {
        const { title } = req.body;
        const userId = req.userId;

        const newProject = new Project({
            user: userId,
            title
        })

        await newProject.save();
        
        return res.status(201).json({ 
            message: "Project created successfully", 
            project: newProject 
        });
    } catch (error) {
        console.error("Error creating project:", error);
        return res.status(500).json({
            message: "Error creating project",
            error: error.message
        });
    }
}

export async function startSandbox(req, res) {
    try {
        const projectId = req.body.projectId;
        console.log(projectId);
        
        const project = await Project.findOne({ _id: projectId, user: req.userId });

        if (!project) {
            return res.status(404).json({ message: "Project not found or access denied." });
        };

        const sandboxId = v7();
            
        await Promise.all([
            createPod(sandboxId, projectId),
            createService(sandboxId),
            setRedisKey(sandboxId)
        ]);
    
        res.status(201).json({
            message: "Sandbox started successfully",
            sandboxId,
            previewUrl: `http://${sandboxId}.preview.localhost`, // ChangeFurther
        })
    } catch (err) {
        return res.status(400).json({
            message: "Unexpected error",
            error: err.message
        })
    }
}

export async function getProjects(req, res){
    try {
        const userId = req.userId;
        const projects = await Project.find({ user: userId });

        return res.status(200).json({ 
            message: "Projects fetched successfully",
            projects 
        });
    } catch (error) {
        console.error("Error fetching projects:", error);
        return res.status(500).json({ message: "Error fetching projects" });
    }
}
