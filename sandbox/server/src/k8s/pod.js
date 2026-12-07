import { k8sCoreApi } from "./config.js";

export async function createPod(sandboxId) {
  const podManifest = {
    apiVersion: "v1",
    kind: "Pod",
    metadata: {
      name: `sandbox-pod-${sandboxId}`,
      labels: {
        sandboxId: sandboxId,
      },
    },
    spec: {
      replicas: 1,
      volumes: [
        {
          name: "workspace-volume",
          emptyDir: {},
        }
      ],
      initContainers: [
        {
          name: 'init-container',
          image: 'sandbox-template',
          imagePullPolicy: 'IfNotPresent',
          command: ['sh', '-c', 'cp -r /workspace/. /seed/'],
          volumeMounts: [
            {
              name: 'workspace-volume',
              mountPath: '/seed',
            },
          ],
        }
      ],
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
          volumeMounts: [
            {
              name: "workspace-volume",
              mountPath: "/workspace",
            },
          ],
        },
        {
          name: "sandbox-agent",
          imagePullPolicy: "Always",
          image: "sandbox-agent:latest",
          ports: [
            {
              containerPort: 8000,
              name: "agent-http",
            }
          ],
          resources: {
            requests: {
              cpu: "250m",
              memory: "500Mi",
            },
            limits: {
              cpu: "500m",
              memory: "1Gi",
            },
          },
          volumeMounts: [
            {
              name: "workspace-volume",
              mountPath: "/workspace",
            },
          ],
        }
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

export async function deletePod(sandboxId){
  try {
    const response = await k8sCoreApi.deleteNamespacedPod({
      namespace: "default",
      name: `sandbox-pod-${sandboxId}`,
    }, {
      gracePeriodSeconds: 0,
    });

    return response;
  } catch(err){
    console.error("Error deleting pod:", err);
    throw err;
  }
}