import { useCallback, useEffect, useMemo, useRef } from "react";
import { fetchSandboxFile, fetchSandboxFiles, startSandbox as startSandboxRequest } from "../api/sandboxApi.js";
import { connectTerminal } from "../api/terminalApi.js";
import { useSandboxState } from "../sandboxState.js";

export default function useSandbox({ requireAuth }) {
  const { state, dispatch } = useSandboxState();
  const socketRef = useRef(null);
  const agentOrigin = useMemo(
    () => (state.sandbox ? `http://${state.sandbox.sandboxId}.agent.localhost` : ""),  // ChangeFurther
    [state.sandbox],
  );

  const setState = useCallback((key, value) => {
    dispatch({ type: "set", key, value });
  }, [dispatch]);

  const fileGroups = useMemo(() => state.files.reduce((groups, file) => {
    const folder = file.includes("/") ? file.slice(0, file.lastIndexOf("/")) : "root";
    (groups[folder] ||= []).push(file);
    return groups;
  }, {}), [state.files]);

  const refreshFiles = useCallback(async () => {
    if (!agentOrigin) return;
    try {
      setState("files", await fetchSandboxFiles(agentOrigin));
    } catch {
      // The workspace keeps its current tree if a refresh fails.
    }
  }, [agentOrigin, setState]);

  const refreshAfterAgent = useCallback(() => {
    dispatch({ type: "update", key: "previewKey", update: (key) => key + 1 });
    refreshFiles();
    setTimeout(() => {
      dispatch({ type: "update", key: "previewKey", update: (key) => key + 1 });
    }, 1200);
  }, [dispatch, refreshFiles]);

  useEffect(() => {
    if (!state.sandbox) return undefined;
    const socket = connectTerminal(agentOrigin, {
      onConnect: () => setState("socketStatus", "connected"),
      onDisconnect: () => setState("socketStatus", "disconnected"),
      onOutput: (data) => dispatch({
        type: "append",
        key: "terminalOutput",
        value: String(data),
        limit: 22000,
      }),
    });
    socketRef.current = socket;
    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [agentOrigin, dispatch, setState, state.sandbox]);

  useEffect(() => {
    if (!state.sandbox) return undefined;
    let cancelled = false;
    fetchSandboxFiles(agentOrigin)
      .then((files) => {
        if (!cancelled) setState("files", files);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [agentOrigin, setState, state.sandbox]);

  useEffect(() => {
    if (!state.sandbox || !state.selectedFile) return undefined;
    let cancelled = false;
    fetchSandboxFile(agentOrigin, state.selectedFile)
      .then((fileContent) => {
        if (!cancelled) setState("fileContent", fileContent);
      })
      .catch(() => {
        if (!cancelled) setState("fileContent", "Unable to load this file right now.");
      });
    return () => {
      cancelled = true;
    };
  }, [agentOrigin, setState, state.sandbox, state.selectedFile]);

  const openSandbox = async (project) => {
    if (!project?._id || state.starting) return;
    setState("starting", true);
    setState("startError", "");
    try {
      const sandbox = await startSandboxRequest(project._id);
      dispatch({
        type: "merge",
        value: {
          sandbox: { ...sandbox, projectTitle: project.title || "Project" },
          terminalOutput: "",
        },
      });
      return true;
    } catch (error) {
      if (error.status === 401) requireAuth();
      setState("startError", error.message || "Could not connect to the sandbox service.");
      return false;
    } finally {
      setState("starting", false);
    }
  };

  const closeSandbox = () => dispatch({ type: "set", key: "sandbox", value: null });
  const sendCommand = (event, input) => {
    event.preventDefault();
    if (!state.command.trim() || !socketRef.current?.connected) return;
    socketRef.current.emit("terminal-input", `${state.command}\r`);
    setState("command", "");
    input?.focus();
  };

  return {
    state,
    agentOrigin,
    fileGroups,
    openSandbox,
    closeSandbox,
    refreshAfterAgent,
    actions: {
      refreshFiles,
      sendCommand,
      setCommand: (command) => setState("command", command),
      selectFile: (selectedFile) => dispatch({
        type: "merge",
        value: { selectedFile, activeTab: "code", mobileFilesOpen: false },
      }),
      setActiveTab: (activeTab) => setState("activeTab", activeTab),
      toggleTerminal: () => setState("terminalOpen", !state.terminalOpen),
      toggleMobileFiles: () => setState("mobileFilesOpen", !state.mobileFilesOpen),
      refreshPreview: () => dispatch({ type: "update", key: "previewKey", update: (key) => key + 1 }),
      clearTerminal: () => setState("terminalOutput", ""),
      clearStartError: () => setState("startError", ""),
      openPreview: () => window.open(state.sandbox.previewUrl, "_blank", "noopener,noreferrer"),
    },
  };
}
