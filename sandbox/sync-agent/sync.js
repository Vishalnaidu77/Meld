import 'dotenv/config'
import chokidar from 'chokidar'
import path from 'node:path'
import fs from 'node:fs/promises'
import {
    S3Client,
    PutObjectCommand,
    DeleteObjectCommand,
    ListObjectsV2Command,
    GetObjectCommand
} from '@aws-sdk/client-s3'

const projectId = process.env.PROJECT_ID
const bucketName = process.env.BUCKET_NAME
const localDirectory = '/workspace'

// if (!projectId) throw new Error('PROJECT_ID environment variable is required')
// if (!bucketName) throw new Error('BUCKET_NAME environment variable is required')

const s3Client = new S3Client({
    region: process.env.AWS_REGION,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
    }
})

function getS3Key(filePath) {
    const relativePath = path.relative(localDirectory, filePath)

    if (!relativePath || relativePath.startsWith('..') || path.isAbsolute(relativePath)) {
        throw new Error(`File is outside localDirectory: ${filePath}`)
    }

    const normalizedRelativePath = relativePath.split(path.sep).join('/')
    return `${projectId}/${normalizedRelativePath}`
}

function isIgnored(relativePath) {
    const normalized = relativePath.split(path.sep).join('/')
    return normalized.split('/').some(part => part.startsWith('.') || part === 'node_modules')
}

async function uploadFile(filePath) {
    try {
        const body = await fs.readFile(filePath)

        await s3Client.send(new PutObjectCommand({
            Bucket: bucketName,
            Key: getS3Key(filePath),
            Body: body
        }))

        console.log(`Synced ${filePath} to s3://${bucketName}/${getS3Key(filePath)}`)
    } catch (error) {
        console.error(`Failed to sync ${filePath}:`, error)
    }
}

async function deleteFile(filePath) {
    try {
        await s3Client.send(new DeleteObjectCommand({
            Bucket: bucketName,
            Key: getS3Key(filePath)
        }))

        console.log(`Deleted s3://${bucketName}/${getS3Key(filePath)}`)
    } catch (error) {
        console.error(`Failed to delete ${filePath}:`, error)
    }
}

async function listLocalFiles(directory = localDirectory) {
    const entries = await fs.readdir(directory, { withFileTypes: true })
    const files = []

    for (const entry of entries) {
        const fullPath = path.join(directory, entry.name)
        const relativePath = path.relative(localDirectory, fullPath)

        if (isIgnored(relativePath)) continue

        if (entry.isDirectory()) {
            files.push(...await listLocalFiles(fullPath))
        } else if (entry.isFile()) {
            files.push(fullPath)
        }
    }

    return files
}

async function listProjectObjects() {
    const objects = []
    let continuationToken

    do {
        const response = await s3Client.send(new ListObjectsV2Command({
            Bucket: bucketName,
            Prefix: `${projectId}/`,
            ContinuationToken: continuationToken
        }))

        for (const item of response.Contents ?? []) {
            if (item.Key && !item.Key.endsWith('/')) objects.push(item.Key)
        }

        continuationToken = response.IsTruncated ? response.NextContinuationToken : undefined
    } while (continuationToken)

    return objects
}

function getLocalPathFromS3Key(key) {
    const relativePath = key.slice(`${projectId}/`.length)
    const parts = relativePath.split('/').filter(Boolean)

    if (!relativePath || parts.some(part => part === '..' || part === '.')) {
        throw new Error(`Unsafe S3 key: ${key}`)
    }

    return path.join(localDirectory, ...parts)
}

async function clearLocalProjectFiles(directory = localDirectory) {
    await fs.mkdir(directory, { recursive: true })
    const entries = await fs.readdir(directory, { withFileTypes: true })

    for (const entry of entries) {
        const fullPath = path.join(directory, entry.name)

        if (entry.name.startsWith('.') || entry.name === 'node_modules') continue

        if (entry.isDirectory()) {
            await fs.rm(fullPath, { recursive: true, force: true })
        } else if (entry.isFile()) {
            await fs.rm(fullPath, { force: true })
        }
    }
}

async function downloadProjectObjects(keys) {
    await clearLocalProjectFiles()

    for (const key of keys) {
        const response = await s3Client.send(new GetObjectCommand({
            Bucket: bucketName,
            Key: key
        }))

        if (!response.Body) continue

        const filePath = getLocalPathFromS3Key(key)
        await fs.mkdir(path.dirname(filePath), { recursive: true })

        const bytes = await response.Body.transformToByteArray()
        await fs.writeFile(filePath, bytes)
        console.log(`Downloaded s3://${bucketName}/${key} to ${filePath}`)
    }
}

async function initialReconcile() {
    await fs.mkdir(localDirectory, { recursive: true })

    const s3Objects = await listProjectObjects()

    if (s3Objects.length > 0) {
        await downloadProjectObjects(s3Objects)
        console.log(`Restored ${s3Objects.length} file(s) for project ${projectId}`)
        return
    }

    const localFiles = await listLocalFiles()
    await Promise.all(localFiles.map(uploadFile))
    console.log(`Uploaded ${localFiles.length} local file(s) for project ${projectId}`)
}

await initialReconcile()

const watcher = chokidar.watch(localDirectory, {
    ignored: [
        /(^|[\/\\])\../,
        /(^|[\/\\])node_modules([\/\\]|$)/,
        /(^|[\/\\])\.git([\/\\]|$)/,
        /(^|[\/\\])\.env([\/\\]|$)/,
    ],
    persistent: true,
    ignoreInitial: true,
    awaitWriteFinish: {
        stabilityThreshold: 300,
        pollInterval: 100
    }
})

watcher
    .on('add', uploadFile)
    .on('change', uploadFile)
    .on('unlink', deleteFile)
    .on('error', error => console.error('Watcher error:', error))
    .on('ready', () => {
        console.log(`Watching ${localDirectory} and syncing project ${projectId} to S3 bucket ${bucketName}`)
    })

async function shutdown() {
    await watcher.close()
    process.exit(0)
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)