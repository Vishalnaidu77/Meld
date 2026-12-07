import { k8sCoreApi } from "./config.js";

export async function createService(sandboxId) {
    const serviceManifest = {   
        apiVersion: "v1",
        metadata: {
            name: `sandbox-service-${sandboxId}`,
            labels: {   
                sandboxId: sandboxId,
            },
        },  
        spec: {
            selector: {
                sandboxId: sandboxId
            },
            ports: [
                {
                    name: "http",
                    port: 80,
                    targetPort: 5173,
                },
                {
                    name: "agent-http",
                    port: 8000,
                    targetPort: 8000,
                },
            ],
            type: "ClusterIP",
        },
    };
    
    try {
        const response = await k8sCoreApi.createNamespacedService({
            namespace: "default",
            body: serviceManifest,
        })
        return response
    } catch (err) {
        console.error("Error creating service:", err);
        throw err;
    }
}

export async function deleteService(sandboxId){
    try {
        const response = await k8sCoreApi.deleteNamespacedService({
            namespace: "default",
            name: `sandbox-service-${sandboxId}`,
        }, {
            gracePeriodSeconds: 0,
        });
        
        return response;
    } catch(err){
        console.error("Error deleting service:", err);
        throw err;
    }
}