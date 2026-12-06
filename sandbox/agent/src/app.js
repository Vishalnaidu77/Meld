import express from 'express'
import morgan from 'morgan'
import fs from 'fs'
import path from 'path'
import { createServer } from 'http'
import { Server } from 'socket.io'
import * as os from 'node:os'
import * as pty from 'node-pty'

const app = express()

const allowedLocalOrigin = /^https?:\/\/(?:[a-z0-9-]+\.)?localhost(?::\d+)?$|^https?:\/\/127\.0\.0\.1(?::\d+)?$/i

app.use((req, res, next) => {
    const origin = req.get('origin')

    if (origin && allowedLocalOrigin.test(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin)
        res.setHeader('Vary', 'Origin')
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, OPTIONS')
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
    }

    if (req.method === 'OPTIONS') {
        return res.sendStatus(204)
    }

    next()
})

app.use(express.json())
app.use(morgan("dev"))
const WORKING_DIR = '/workspace'

const httpServer = createServer(app);

const io = new Server(httpServer, {
    cors: {
        origin: "*",
        methods: ["GET", "POST", "PATCH"]
    }
});

const shell = os.platform() === 'win32' ? 'powershell.exe' : 'bash';

const ptyProcess = pty.spawn(shell, [], {
  name: 'xterm-color',
  cols: 80,
  rows: 30,
  cwd: "/workspace",
  env: process.env
});

ptyProcess.onData((data) => {
    io.emit("terminal-output", data);
});

ptyProcess.onExit(({ exitCode, signal}) => {
    console.log(`pty process exited with code ${exitCode} and signal ${signal}`);
})

io.on("connection", (socket) => {
    console.log(`Client connected: ${socket.id}`);

    socket.on("terminal-input", (data) => {
        ptyProcess.write(data);
    });

    socket.on("disconnect", () => {
        console.log(`Client disconnected: ${socket.id}`);
    })
})

app.get("/", (req, res) => {
    res.status(200).json({
        message: "Sandbox agent is running",
    })
})

/**
 * @route GET /list-files
 * @description Lists all files in the working directory and its subdirectories. Return a JSON object with the file path relative to the working directory. Exclude directories like node_modules, .git, dist, and any hidden files or directories.
 * - e.g. {
 *   "files": [
 *    "file1.txt",
 *    "src/file2.txt",
 *    "src/subdir/file3.txt"
 *   ]
 *  }
 */

app.get("/list-files", async (req, res) => {

    const listFiles = async (dir) => {
        let results = [];
        const list = await fs.promises.readdir(dir, { withFileTypes: true });

        for (const item of list) {
            const itemPath = path.join(dir, item.name);
            const relativePath = path.relative(WORKING_DIR, itemPath);
            
            if (item.isDirectory()) {
                if (!['node_modules', '.git', 'dist'].includes(item.name)) {
                    results = results.concat(await listFiles(itemPath));
                }
            } else {
                if (!item.name.startsWith('.')) {
                    results.push(itemPath.replace(WORKING_DIR, ""));
                }
            }
        }
        return results;
    };

    const files = await listFiles(WORKING_DIR);
    res.status(200).json({
        message: "Files listed successfully",
        files: files
    });
})

/**
 * @route GET /read-file
 * @description Reads the content of all files requested in the query parameter 'files' and returns their content as a JSON object.
 * - e.g., /read-file?files=file1.txt,/src/file2.txt
 */
app.get("/read-file", async (req, res) => {
    const files = req.query.files;

    if (!files) {
        return res.status(400).json({
            error: "No files specified in the query parameter 'files'."
        });
    }

    const fileList = files.split(',');
    const response = await Promise.all(fileList.map(async (file) => {
        const filePath = path.join(WORKING_DIR, file);
        try {
            const content = await fs.promises.readFile(filePath, 'utf-8');
            return {
                [filePath.replace(WORKING_DIR, "")]: content
            }
        } catch (err) {
            return {
                [filePath.replace(WORKING_DIR, "")]: `Error reading file: ${err.message}`
            }
        }
    }))

    res.status(200).json({
        message: "Files read successfully",
        files: response
    });
});


/**
 * @route PATCH /update-file
 * @description Updates the content of a specified file with the new content provided in the request body. The request body should contain a property `updates` which is a JSON Array of object, each object containing the `filePath` and the `newContent` to be written to that file.
 */

app.patch("/update-file", async (req, res) => {
    const updates = req.body.updates;

    if (!updates || !Array.isArray(updates)) {
        return res.status(400).json({
            error: "Invalid request body. Expected a JSON array of updates."
        });
    };

    const response = await Promise.all(updates.map(async (update) => {
        const { file, content } = update;
        const filePath = path.join(WORKING_DIR, file);
        
        try {
            const result = await fs.promises.writeFile(filePath, content, 'utf-8');
            return {
                [filePath.replace(WORKING_DIR, "")]: content
            }
        } catch (err) {
            return {
                [filePath.replace(WORKING_DIR, "")]: `Error updating file: ${err.message}`
            }
        };
    }))

    res.status(200).json({
        message: "Files updated successfully",
        files: response
    });
});


/**
 * @route POST /create-file
 * @description Creates a new file with the specified content. The request body should contain a property `file` for the file name and `content` for the content to be written to that file.
 */

app.post("/create-file", async (req, res) => {

    const files = req.body.files;

    if (!files || !Array.isArray(files)) {
        return res.status(400).json({
            error: "Invalid request body. Expected a JSON array of files.",
            success: false
        });
    };

    const response = await Promise.all(files.map(async (fileObj) => {
        const { file, content } = fileObj;
        const filePath = path.join(WORKING_DIR, file);
        try {
            await fs.promises.mkdir(path.dirname(filePath), { recursive: true });
            const result = await fs.promises.writeFile(filePath, content, 'utf-8');
            return {
                [filePath.replace(WORKING_DIR, "")]: "File created successfully"
            }
        } catch (err) {
            return {
                [filePath.replace(WORKING_DIR, "")]: `Error creating file: ${err.message}`
            }
        }
    }));

    return res.status(200).json({
        message: "Files created successfully",
        files: response
    });
})

export default httpServer;
