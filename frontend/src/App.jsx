import { useEffect, useMemo, useRef, useState } from "react";
import { io } from "socket.io-client";
import "./App.css";

const Icon = ({ name, size = 18, ...props }) => {
  const paths = {
    spark: (
      <>
        <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
        <path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" />
      </>
    ),
    terminal: (
      <>
        <path d="m4 17 6-5-6-5" />
        <path d="M12 19h8" />
      </>
    ),
    code: (
      <>
        <path d="m8 8-4 4 4 4M16 8l4 4-4 4m-2-11-4 14" />
      </>
    ),
    eye: (
      <>
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ),
    arrow: (
      <>
        <path d="M12 19V5m-7 7 7-7 7 7" />
      </>
    ),
    plus: (
      <>
        <path d="M12 5v14m-7-7h14" />
      </>
    ),
    refresh: (
      <>
        <path d="M20 7v5h-5M4 17v-5h5" />
        <path d="M5.6 9a7 7 0 0 1 11.6-2L20 12M4 12l2.8 5a7 7 0 0 0 11.6-2" />
      </>
    ),
    external: (
      <>
        <path d="M14 3h7v7m-12 4L21 3" />
        <path d="M19 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h6" />
      </>
    ),
    file: (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
        <path d="M14 2v6h6M8 13h8m-8 4h8" />
      </>
    ),
    close: (
      <>
        <path d="m18 6-12 12M6 6l12 12" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    menu: (
      <>
        <path d="M4 6h16M4 12h16M4 18h16" />
      </>
    ),
    command: (
      <>
        <path d="M9 7V5a2 2 0 1 0-2 2h10a2 2 0 1 0-2-2v14a2 2 0 1 0 2-2H7a2 2 0 1 0 2 2V7Z" />
      </>
    ),
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {paths[name]}
    </svg>
  );
};

const initialMessages = [
  {
    role: "assistant",
    text: "Hey there! Tell me what you want to make, and I’ll build it in your sandbox. You can ask for a landing page, a dashboard, a little experiment — anything.",
  },
];

async function requestSandboxStart() {
  const attempts = 2;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const response = await fetch("/api/sandbox/start", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: "{}",
    });
    const responseText = await response.text();
    let data;
    try {
      data = responseText ? JSON.parse(responseText) : {};
    } catch {
      const routeMiss = /Cannot POST\s+\/api\/sandbox\/start/i.test(responseText);
      if (routeMiss && attempt + 1 < attempts) {
        await new Promise((resolve) => setTimeout(resolve, 450));
        continue;
      }
      throw new Error(
        routeMiss
          ? "The sandbox API route is unavailable. Check that the API service and frontend proxy are running."
          : `The sandbox API returned an unexpected response (HTTP ${response.status}).`,
      );
    }

    if (!response.ok || !data.sandboxId) {
      throw new Error(data.error || data.message || `Could not start the sandbox (HTTP ${response.status}).`);
    }
    return data;
  }
  throw new Error("Could not start the sandbox. Please try again.");
}

function App() {
  const [sandbox, setSandbox] = useState(null);
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState("");
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState(initialMessages);
  const [streaming, setStreaming] = useState(false);
  const [activity, setActivity] = useState([]);
  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState("src/App.jsx");
  const [fileContent, setFileContent] = useState("");
  const [terminalOutput, setTerminalOutput] = useState("");
  const [command, setCommand] = useState("");
  const [socketStatus, setSocketStatus] = useState("connecting");
  const [previewKey, setPreviewKey] = useState(0);
  const [activeTab, setActiveTab] = useState("preview");
  const [terminalOpen, setTerminalOpen] = useState(true);
  const [mobileFilesOpen, setMobileFilesOpen] = useState(false);
  const chatEndRef = useRef(null);
  const terminalEndRef = useRef(null);
  const terminalInputRef = useRef(null);
  const socketRef = useRef(null);

  const agentOrigin = useMemo(
    () => (sandbox ? `http://${sandbox.sandboxId}.agent.localhost` : ""),
    [sandbox],
  );

  useEffect(() => {
    if (!sandbox) return undefined;
    const socket = io(agentOrigin, { transports: ["websocket", "polling"] });
    socketRef.current = socket;
    socket.on("connect", () => setSocketStatus("connected"));
    socket.on("disconnect", () => setSocketStatus("disconnected"));
    socket.on("connect_error", () => setSocketStatus("disconnected"));
    socket.on("terminal-output", (data) =>
      setTerminalOutput((current) => (current + String(data)).slice(-22000)),
    );
    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [sandbox, agentOrigin]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, activity]);
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [terminalOutput]);
  useEffect(() => {
    if (!sandbox) return;
    let cancelled = false;
    fetch(`${agentOrigin}/list-files`)
      .then((response) => response.json())
      .then((data) => {
        if (!cancelled && Array.isArray(data.files))
          setFiles(data.files.map((file) => file.replace(/^\//, "")));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [sandbox, agentOrigin]);

  useEffect(() => {
    if (!sandbox || !selectedFile) return;
    let cancelled = false;
    fetch(`${agentOrigin}/read-file?files=${encodeURIComponent(selectedFile)}`)
      .then((response) => response.json())
      .then((data) => {
        if (cancelled) return;
        const file = data.files?.[0];
        setFileContent(
          file?.[`/${selectedFile}`] ?? file?.[selectedFile] ?? "",
        );
      })
      .catch(() => {
        if (!cancelled) setFileContent("Unable to load this file right now.");
      });
    return () => {
      cancelled = true;
    };
  }, [sandbox, agentOrigin, selectedFile]);

  const startSandbox = async () => {
    setStarting(true);
    setStartError("");
    try {
      const data = await requestSandboxStart();
      setSandbox(data);
      setMessages(initialMessages);
      setActivity([]);
      setTerminalOutput("");
    } catch (error) {
      setStartError(
        error.message || "Could not connect to the sandbox service.",
      );
    } finally {
      setStarting(false);
    }
  };

  const sendPrompt = async (value = prompt) => {
    const message = value.trim();
    if (!message || !sandbox || streaming) return;
    setPrompt("");
    setStreaming(true);
    setActivity([]);
    setMessages((current) => [...current, { role: "user", text: message }]);
    try {
      const response = await fetch("/api/ai/invoke", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "text/event-stream",
        },
        body: JSON.stringify({ message, sandboxId: sandbox.sandboxId }),
      });
      if (!response.ok || !response.body)
        throw new Error(
          (await response.text()) ||
            "The AI service could not process that request.",
        );
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let events = [];
      let currentEvent = "message";
      let streamError = "";
      let finalResponse = "";
      const handleLine = (line) => {
        if (line.startsWith("event:")) {
          currentEvent = line.slice(6).trim();
          return;
        }
        if (!line.startsWith("data:")) {
          if (!line.trim()) currentEvent = "message";
          return;
        }
        const data = line.slice(5).trim();
        const eventType = currentEvent;
        currentEvent = "message";
        if (!data || data === "[DONE]") return;
        if (eventType === "error") {
          try {
            streamError = JSON.parse(data).error || "The AI service failed.";
          } catch {
            streamError = data;
          }
          return;
        }
        if (eventType === "final") {
          try {
            finalResponse = JSON.parse(data).message || "";
          } catch {
            finalResponse = data;
          }
          return;
        }
        events.push(data);
        setActivity((current) => [...current.slice(-7), data]);
      };
      while (true) {
        const { value: chunk, done } = await reader.read();
        buffer += decoder.decode(chunk || new Uint8Array(), { stream: !done });
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() || "";
        lines.forEach(handleLine);
        if (done) break;
      }
      if (buffer) handleLine(buffer);
      if (streamError) throw new Error(streamError);
      const changedFiles = events.some((event) =>
        /updateFiles tool (?:response|invoked)|Files updated successfully/i.test(
          event,
        ),
      );
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          text:
            finalResponse ||
            (changedFiles
              ? "The agent finished updating your files. The live preview is ready to explore."
              : "The agent finished, but did not return a final text response."),
        },
      ]);
      setPreviewKey((key) => key + 1);
      fetch(`${agentOrigin}/list-files`)
        .then((result) => result.json())
        .then((data) => {
          if (Array.isArray(data.files))
            setFiles(data.files.map((file) => file.replace(/^\//, "")));
        })
        .catch(() => {});
      setTimeout(() => setPreviewKey((key) => key + 1), 1200);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          error: true,
          text:
            error.message || "Something went wrong. Try sending that again.",
        },
      ]);
    } finally {
      setStreaming(false);
    }
  };

  const sendCommand = (event) => {
    event.preventDefault();
    if (!command.trim() || !socketRef.current?.connected) return;
    socketRef.current.emit("terminal-input", `${command}\r`);
    setCommand("");
    terminalInputRef.current?.focus();
  };

  const fileGroups = files.reduce((groups, file) => {
    const folder = file.includes("/")
      ? file.slice(0, file.lastIndexOf("/"))
      : "root";
    (groups[folder] ||= []).push(file);
    return groups;
  }, {});

  if (!sandbox)
    return (
      <main className="welcome-screen">
        <header className="welcome-nav">
          <a className="brand" href="#home">
            <span className="brand-mark">
              <Icon name="spark" size={19} />
            </span>
            meld<span className="brand-period">.</span>
          </a>
          <div className="nav-note">
            <span className="status-dot" /> Your creative workspace
          </div>
        </header>
        <section className="welcome-content" id="home">
          <div className="welcome-kicker">
            <span className="kicker-line" /> YOUR IDEAS, INSTANTLY
          </div>
          <h1>
            A little idea can
            <br />
            go <span> a long way.</span>
          </h1>
          <p className="welcome-copy">
            A fresh canvas, a helpful AI, and a live preview. Start a sandbox
            and make something wonderful.
          </p>
          <button
            className="start-button"
            onClick={startSandbox}
            disabled={starting}
          >
            <span>{starting ? "Preparing your space…" : "Start building"}</span>
            <Icon name={starting ? "spark" : "arrow"} size={18} />
          </button>
          {startError && (
            <p className="error-note" role="alert">
              {startError}
            </p>
          )}
          <div className="welcome-footnote">
            <Icon name="check" size={14} /> A private workspace, ready in
            seconds
          </div>
          <div className="welcome-orbit orbit-one" />
          <div className="welcome-orbit orbit-two" />
          <div className="welcome-sparkle">✳</div>
        </section>
        <footer className="welcome-footer">
          <span>Made for the curious.</span>
          <span className="footer-pip" />{" "}
          <span>Built one prompt at a time.</span>
        </footer>
      </main>
    );

  return (
    <main className="studio-shell">
      <header className="studio-topbar">
        <div className="topbar-left">
          <a className="brand studio-brand" href="#home">
            <span className="brand-mark">
              <Icon name="spark" size={17} />
            </span>
            meld<span className="brand-period">.</span>
          </a>
          <span className="topbar-divider" />
          <span className="project-label">Untitled project</span>
          <span className="draft-pill">DRAFT</span>
        </div>
        <div className="topbar-right">
          <div className="sandbox-state">
            <span className="status-dot" /> Sandbox running
          </div>
          <button
            className="icon-button mobile-files-toggle"
            aria-label="Toggle files"
            onClick={() => setMobileFilesOpen(!mobileFilesOpen)}
          >
            <Icon name="menu" />
          </button>
          <button
            className="topbar-share"
            onClick={() =>
              window.open(sandbox.previewUrl, "_blank", "noopener,noreferrer")
            }
          >
            <Icon name="external" size={15} /> Open preview
          </button>
          <button className="avatar">M</button>
        </div>
      </header>
      <div className="studio-body">
        <aside
          className={`file-sidebar ${mobileFilesOpen ? "mobile-open" : ""}`}
        >
          <div className="sidebar-heading">
            <span>PROJECT FILES</span>
            <button
              className="tiny-icon"
              title="Refresh files"
              onClick={() =>
                fetch(`${agentOrigin}/list-files`)
                  .then((r) => r.json())
                  .then((d) =>
                    setFiles((d.files || []).map((f) => f.replace(/^\//, ""))),
                  )
                  .catch(() => {})
              }
            >
              <Icon name="refresh" size={14} />
            </button>
          </div>
          <div className="file-tree">
            <div className="tree-root">
              <span className="tree-chevron">⌄</span>
              <span className="folder-icon">▰</span> workspace
            </div>
            {Object.entries(fileGroups)
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([folder, items]) => (
                <div className="tree-group" key={folder}>
                  {folder !== "root" && (
                    <div className="tree-folder">
                      <span className="tree-chevron">⌄</span>
                      <span className="folder-icon">▰</span>
                      {folder}
                    </div>
                  )}
                  {items.map((file) => (
                    <button
                      key={file}
                      className={`tree-file ${selectedFile === file ? "selected" : ""}`}
                      onClick={() => {
                        setSelectedFile(file);
                        setActiveTab("code");
                        setMobileFilesOpen(false);
                      }}
                    >
                      <Icon name="file" size={14} />
                      <span>{file.split("/").pop()}</span>
                      {selectedFile === file && (
                        <span className="selected-dot" />
                      )}
                    </button>
                  ))}
                </div>
              ))}
            {!files.length && (
              <div className="file-loading">Loading files…</div>
            )}
          </div>
          <div className="sidebar-bottom">
            <div className="runtime-icon">
              <Icon name="command" size={16} />
            </div>
            <div>
              <strong>Node.js 22</strong>
              <small>Vite · React · Tailwind</small>
            </div>
            <span className="online-dot" />
          </div>
        </aside>
        <section className="main-workspace">
          <div className="workspace-tabs">
            <button
              className={`workspace-tab ${activeTab === "preview" ? "active" : ""}`}
              onClick={() => setActiveTab("preview")}
            >
              <Icon name="eye" size={15} /> Preview
            </button>
            <button
              className={`workspace-tab ${activeTab === "code" ? "active" : ""}`}
              onClick={() => setActiveTab("code")}
            >
              <Icon name="code" size={15} /> Code{" "}
              <span className="tab-file-name">
                {selectedFile.split("/").pop()}
              </span>
            </button>
            <div className="workspace-tabs-spacer" />
            <span className="preview-live">
              <span className="status-dot" /> Live
            </span>
            <button
              className="tiny-icon"
              title="Refresh preview"
              onClick={() => setPreviewKey((key) => key + 1)}
            >
              <Icon name="refresh" size={15} />
            </button>
          </div>
          <div className="workspace-canvas">
            {activeTab === "preview" ? (
              <iframe
                key={previewKey}
                className="preview-frame"
                src={`${sandbox.previewUrl}${previewKey ? `?v=${previewKey}` : ""}`}
                title="Live sandbox preview"
              />
            ) : (
              <div className="code-view">
                <div className="code-breadcrumb">
                  <Icon name="file" size={14} />
                  <span>{selectedFile}</span>
                  <span className="read-only-tag">READ ONLY</span>
                </div>
                <pre>
                  <code>{fileContent || "Loading file…"}</code>
                </pre>
              </div>
            )}
          </div>
          <section
            className={`terminal-panel ${terminalOpen ? "terminal-expanded" : "terminal-collapsed"}`}
          >
            <div className="terminal-header">
              <div className="terminal-title">
                <Icon name="terminal" size={15} />
                <span>Terminal</span>
                <span className="terminal-session">bash</span>
                <span className={`terminal-connection ${socketStatus}`}>
                  <span className="status-dot" />
                  {socketStatus === "connected"
                    ? "Connected"
                    : socketStatus === "connecting"
                      ? "Connecting"
                      : "Offline"}
                </span>
              </div>
              <div className="terminal-actions">
                <button
                  className="tiny-icon"
                  title="Clear terminal"
                  onClick={() => setTerminalOutput("")}
                >
                  <Icon name="refresh" size={14} />
                </button>
                <button
                  className="tiny-icon terminal-toggle"
                  aria-label={
                    terminalOpen ? "Collapse terminal" : "Expand terminal"
                  }
                  onClick={() => setTerminalOpen(!terminalOpen)}
                >
                  {terminalOpen ? "⌄" : "⌃"}
                </button>
              </div>
            </div>
            {terminalOpen && (
              <>
                <div
                  className="terminal-output"
                  onClick={() => terminalInputRef.current?.focus()}
                >
                  <pre>{terminalOutput || "Connecting to sandbox…"}</pre>
                  <div ref={terminalEndRef} />
                </div>
                <form className="terminal-command" onSubmit={sendCommand}>
                  <span className="terminal-prompt">$</span>
                  <input
                    ref={terminalInputRef}
                    aria-label="Terminal command"
                    value={command}
                    onChange={(event) => setCommand(event.target.value)}
                    placeholder={
                      socketStatus === "connected"
                        ? "Type a command…"
                        : "Waiting for terminal connection…"
                    }
                    disabled={socketStatus !== "connected"}
                  />
                  <span className="terminal-hint">↵</span>
                </form>
              </>
            )}
          </section>
        </section>
        <aside className="chat-sidebar">
          <div className="chat-heading">
            <div className="chat-heading-icon">
              <Icon name="spark" size={17} />
            </div>
            <div>
              <strong>Build with AI</strong>
              <small>Your creative copilot</small>
            </div>
            <button
              className="tiny-icon chat-new"
              title="New conversation"
              onClick={() => setMessages(initialMessages)}
            >
              <Icon name="plus" size={16} />
            </button>
          </div>
          <div className="chat-messages">
            {messages.map((item, index) => (
              <div
                className={`message-row ${item.role}`}
                key={`${index}-${item.role}`}
              >
                <div
                  className={`message-avatar ${item.role === "assistant" ? "ai-avatar" : ""}`}
                >
                  {item.role === "assistant" ? (
                    <Icon name="spark" size={14} />
                  ) : (
                    "M"
                  )}
                </div>
                <div className="message-body">
                  <span className="message-name">
                    {item.role === "assistant" ? "Meld AI" : "You"}
                  </span>
                  <div
                    className={`message-bubble ${item.error ? "message-error" : ""}`}
                  >
                    {item.text}
                  </div>
                </div>
              </div>
            ))}
            {streaming && (
              <div className="message-row assistant">
                <div className="message-avatar ai-avatar">
                  <Icon name="spark" size={14} />
                </div>
                <div className="message-body">
                  <span className="message-name">
                    Meld AI <span className="working-label">working</span>
                  </span>
                  <div className="typing-indicator">
                    <i />
                    <i />
                    <i />
                  </div>
                </div>
              </div>
            )}
            {activity.length > 0 && streaming && (
              <div className="activity-card">
                <div className="activity-heading">
                  <span className="activity-pulse" /> BUILD LOG{" "}
                  <span className="activity-count">{activity.length}</span>
                </div>
                {activity.slice(-4).map((line, index) => (
                  <div className="activity-line" key={`${line}-${index}`}>
                    <Icon name="check" size={12} />
                    <span>
                      {line.length > 72 ? `${line.slice(0, 72)}…` : line}
                    </span>
                  </div>
                ))}
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
          <div className="chat-compose-area">
            <div className="prompt-suggestions">
              {["A portfolio site", "A cozy bookshop"].map((idea) => (
                <button
                  key={idea}
                  disabled={streaming}
                  onClick={() =>
                    sendPrompt(
                      `Create ${idea.toLowerCase()} with a polished design`,
                    )
                  }
                >
                  {idea}
                </button>
              ))}
            </div>
            <form
              className="chat-composer"
              onSubmit={(event) => {
                event.preventDefault();
                sendPrompt();
              }}
            >
              <textarea
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    sendPrompt();
                  }
                }}
                placeholder="Describe what you want to build…"
                rows={3}
                disabled={streaming}
              />
              <div className="composer-bottom">
                <span>
                  <Icon name="spark" size={13} /> AI can make mistakes
                </span>
                <button
                  className="send-button"
                  disabled={!prompt.trim() || streaming}
                  aria-label="Send message"
                >
                  <Icon name="arrow" size={17} />
                </button>
              </div>
            </form>
            <div className="composer-shortcut">
              Press <kbd>↵</kbd> to send <span>·</span> <kbd>Shift ↵</kbd> for a
              new line
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}

export default App;
