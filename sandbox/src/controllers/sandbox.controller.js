import { v7 as uuid } from 'uuid'
import { createPod } from '../kubernetes/podd';
import { createSandboxIngress, createService } from '../kubernetes/service';

export async function startSandbox(req, res){
    const sandboxId = uuid()
    const s3Bucket = process.env.S3_BUCKET;

    if(!s3Bucket){
        return res.status(500).json({ error: "S3_BUCKET env var is not set" });
    }

    try {
        const podResult = await createPod(sandboxId, s3Bucket);
        const serviceResult = await createService(sandboxId);
        const urls = await createSandboxIngress(sandboxId);

        res.json({
            sandboxId,
            pod: podResult?.metadata?.name,
            service: serviceResult?.response?.metadata?.name,
            urls,
        });
    } catch (err) {
        console.error("Error starting sandbox:", err);
        res.status(500).json({ error: err.message });
    }
}