import * as K8sApi from '@kubernetes/client-node';

const ks = new K8sApi.kubeConfig();
kc.loadFromDefault();

export const k8sCoreV1Api = kc.makeApiClient(K8sApi.Corev1Api);