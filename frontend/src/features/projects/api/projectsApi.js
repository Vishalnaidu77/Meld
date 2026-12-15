import { parseApiResponse } from "../../../shared/api/response.js";

export async function fetchProjects() {
  const response = await fetch("/api/sandbox/projects", {
    credentials: "include",
    headers: { Accept: "application/json" },
  });
  const data = await parseApiResponse(response, "Loading projects");
  return Array.isArray(data.projects) ? data.projects : [];
}

export async function createProject(title) {
  const response = await fetch("/api/sandbox/project", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ title }),
  });
  const data = await parseApiResponse(response, "Creating project");
  if (!data.project?._id) throw new Error("The API did not return the new project.");
  return data.project;
}
