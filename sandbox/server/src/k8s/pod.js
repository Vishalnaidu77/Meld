import { k8sCoreApi } from "./config.js";

export async function createPod(sandboxId, projectId) {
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
        },
      ],
      initContainers: [
        {
          name: "init-container",
          image: "651171147743.dkr.ecr.ap-south-1.amazonaws.com/sandbox-template",
          imagePullPolicy: "IfNotPresent",
          command: ["sh", "-c", "cp -r /workspace/. /seed/"],
          volumeMounts: [
            {
              name: "workspace-volume",
              mountPath: "/seed",
            },
          ],
        },
      ],
      containers: [
        {
          name: "sandbox-template",
          imagePullPolicy: "IfNotPresent",
          image: "651171147743.dkr.ecr.ap-south-1.amazonaws.com/sandbox-template",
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
          image: "651171147743.dkr.ecr.ap-south-1.amazonaws.com/sandbox-agent",
          ports: [
            {
              containerPort: 8000,
              name: "agent-http",
            },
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
        },
        {
          name: "sync-agent",
          imagePullPolicy: "Always",
          image: "651171147743.dkr.ecr.ap-south-1.amazonaws.com/sync-agent",
          ports: [
            {
              containerPort: 8000,
              name: "sync-http",
            },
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
          env: [
            {
              name: "PROJECT_ID",
              value: projectId
            },
            {
              name: "AWS_ACCESS_KEY_ID",
              valueFrom: {
                secretKeyRef: {
                  name: "aws",
                  key: "AWS_ACCESS_KEY_ID",
                },
              },
            },
            {
              name: "AWS_SECRET_ACCESS_KEY",
              valueFrom: {
                secretKeyRef: {
                  name: "aws",
                  key: "AWS_SECRET_ACCESS_KEY",
                },
              },
            },
            {
              name: "AWS_REGION",
              valueFrom: {
                secretKeyRef: {
                  name: "aws",
                  key: "AWS_REGION",
                },
              },
            },
            {
              name: "BUCKET_NAME",
              valueFrom: {
                secretKeyRef: {
                  name: "aws",
                  key: "BUCKET_NAME",
                },
              },
            }
          ],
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

export async function deletePod(sandboxId) {
  try {
    const response = await k8sCoreApi.deleteNamespacedPod(
      {
        namespace: "default",
        name: `sandbox-pod-${sandboxId}`,
      },
      {
        gracePeriodSeconds: 0,
      },
    );

    return response;
  } catch (err) {
    console.error("Error deleting pod:", err);
    throw err;
  }
}
