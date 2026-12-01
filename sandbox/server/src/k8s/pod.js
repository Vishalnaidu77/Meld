import { k8sCoreApi } from "./config.js";

export async function createPod(sandboxId) {
  const podManifest = {
    apiVersion: "v1",
    kind: "Pod",
    metadata: {
      name: `sandbox-pod-${sandboxId}`,
      labels: {
        app: "sandbox",
        sandboxId: sandboxId,
      },
    },
    spec: {
      replicas: 1,
      containers: [
        {
          name: "sandbox-template",
          imagePullPolicy: "IfNotPresent",
          image: "sandbox-template:latest",
          ports: [
            {
              containerPort: 5173,
              name: "http",
            },
          ],
          resources: {
            requests: {
              cpu: "250m",
              memory: "200Mi",
            },
            limits: {
              cpu: "500m",
              memory: "400Mi",
            },
          },
        },
      ],
    },
  };

  try {
    const response = await k8sCoreApi.createNamespacedPod({
      namespace: "default",
      body: podManifest,
    });
    return response;
  } catch (err) {
    console.error("Error creating pod:", err);
    throw err;
  }
}
