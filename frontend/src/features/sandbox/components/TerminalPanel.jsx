import { useEffect, useRef } from "react";
import Icon from "../../../shared/components/Icon.jsx";

export default function TerminalPanel({ state, actions }) {
  const terminalEndRef = useRef(null);
  const terminalInputRef = useRef(null);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [state.terminalOutput]);

  return (
    <section className={`terminal-panel ${state.terminalOpen ? "terminal-expanded" : "terminal-collapsed"}`}>
      <div className="terminal-header">
        <div className="terminal-title">
          <Icon name="terminal" size={15} /><span>Terminal</span><span className="terminal-session">bash</span>
          <span className={`terminal-connection ${state.socketStatus}`}>
            <span className="status-dot" />
            {state.socketStatus === "connected" ? "Connected" : state.socketStatus === "connecting" ? "Connecting" : "Offline"}
          </span>
        </div>
        <div className="terminal-actions">
          <button className="tiny-icon" title="Clear terminal" onClick={actions.clearTerminal}><Icon name="refresh" size={14} /></button>
          <button className="tiny-icon terminal-toggle" aria-label={state.terminalOpen ? "Collapse terminal" : "Expand terminal"} onClick={actions.toggleTerminal}>
            {state.terminalOpen ? "⌄" : "⌃"}
          </button>
        </div>
      </div>
      {state.terminalOpen && (
        <>
          <div className="terminal-output" onClick={() => terminalInputRef.current?.focus()}>
            <pre>{state.terminalOutput || "Connecting to sandbox…"}</pre>
            <div ref={terminalEndRef} />
          </div>
          <form className="terminal-command" onSubmit={(event) => actions.sendCommand(event, terminalInputRef.current)}>
            <span className="terminal-prompt">$</span>
            <input
              ref={terminalInputRef}
              aria-label="Terminal command"
              value={state.command}
              onChange={(event) => actions.setCommand(event.target.value)}
              placeholder={state.socketStatus === "connected" ? "Type a command…" : "Waiting for terminal connection…"}
              disabled={state.socketStatus !== "connected"}
            />
            <span className="terminal-hint">↵</span>
          </form>
        </>
      )}
    </section>
  );
}
