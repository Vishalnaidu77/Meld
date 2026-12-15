import { parseApiResponse } from "../../../shared/api/response.js";

export async function startSandbox(projectId) {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const response = await fetch("/api/sandbox/start", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      credentials: "include",
      body: JSON.stringify({ projectId }),
    });
    const responseText = await response.text();
    let data;

    try {
      data = responseText ? JSON.parse(responseText) : {};
    } catch {
      const routeMiss = /Cannot POST\s+\/api\/sandbox\/start/i.test(responseText);
      if (routeMiss && attempt === 0) {
        await new Promise((resolve) => setTimeout(resolve, 450));
        continue;
      }

      const error = new Error(
        routeMiss
          ? "The sandbox API route is unavailable. Check that the API service and frontend proxy are running."
          : `The sandbox API returned an unexpected response (HTTP ${response.status}).`,
      );
      error.status = response.status;
      throw error;
    }

    if (!response.ok || !data.sandboxId) {
      const error = new Error(data.error || data.message || `Could not start the sandbox (HTTP ${response.status}).`);
      error.status = response.status;
      throw error;
    }
    return data;
  }
  throw new Error("Could not start the sandbox. Please try again.");
}

export async function fetchSandboxFiles(agentOrigin) {
  const response = await fetch(`${agentOrigin}/list-files`);
  const data = await parseApiResponse(response, "Loading project files");
  return Array.isArray(data.files) ? data.files.map((file) => file.replace(/^\//, "")) : [];
}

export async function fetchSandboxFile(agentOrigin, filePath) {
  const response = await fetch(`${agentOrigin}/read-file?files=${encodeURIComponent(filePath)}`);
  const data = await parseApiResponse(response, "Reading project file");
  const file = data.files?.[0];
  return file?.[`/${filePath}`] ?? file?.[filePath] ?? "";
}
