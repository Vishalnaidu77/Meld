import { useEffect, useRef } from "react";
import Icon from "../../../shared/components/Icon.jsx";

export default function ChatPanel({ state, actions }) {
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [state.messages, state.activity]);

  const submitPrompt = (event) => {
    event.preventDefault();
    actions.sendPrompt();
  };

  return (
    <aside className="chat-sidebar">
      <div className="chat-heading">
        <div className="chat-heading-icon"><Icon name="spark" size={17} /></div>
        <div><strong>Build with AI</strong><small>Your creative copilot</small></div>
        <button className="tiny-icon chat-new" title="New conversation" onClick={actions.newConversation}>
          <Icon name="plus" size={16} />
        </button>
      </div>
      <div className="chat-messages">
        {state.messages.map((item, index) => (
          <div className={`message-row ${item.role}`} key={`${index}-${item.role}`}>
            <div className={`message-avatar ${item.role === "assistant" ? "ai-avatar" : ""}`}>
              {item.role === "assistant" ? <Icon name="spark" size={14} /> : "M"}
            </div>
            <div className="message-body">
              <span className="message-name">{item.role === "assistant" ? "Meld AI" : "You"}</span>
              <div className={`message-bubble ${item.error ? "message-error" : ""}`}>{item.text}</div>
            </div>
          </div>
        ))}
        {state.streaming && (
          <div className="message-row assistant">
            <div className="message-avatar ai-avatar"><Icon name="spark" size={14} /></div>
            <div className="message-body">
              <span className="message-name">Meld AI <span className="working-label">working</span></span>
              <div className="typing-indicator"><i /><i /><i /></div>
            </div>
          </div>
        )}
        {state.activity.length > 0 && state.streaming && (
          <div className="activity-card">
            <div className="activity-heading"><span className="activity-pulse" /> BUILD LOG <span className="activity-count">{state.activity.length}</span></div>
            {state.activity.slice(-4).map((line, index) => (
              <div className="activity-line" key={`${line}-${index}`}>
                <Icon name="check" size={12} />
                <span>{line.length > 72 ? `${line.slice(0, 72)}…` : line}</span>
              </div>
            ))}
          </div>
        )}
        <div ref={chatEndRef} />
      </div>
      <div className="chat-compose-area">
        <div className="prompt-suggestions">
          {["A portfolio site", "A cozy bookshop"].map((idea) => (
            <button key={idea} disabled={state.streaming} onClick={() => actions.sendPrompt(`Create ${idea.toLowerCase()} with a polished design`)}>
              {idea}
            </button>
          ))}
        </div>
        <form className="chat-composer" onSubmit={submitPrompt}>
          <textarea
            value={state.prompt}
            onChange={(event) => actions.setPrompt(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                actions.sendPrompt();
              }
            }}
            placeholder="Describe what you want to build…"
            rows={3}
            disabled={state.streaming}
          />
          <div className="composer-bottom">
            <span><Icon name="spark" size={13} /> AI can make mistakes</span>
            <button className="send-button" disabled={!state.prompt.trim() || state.streaming} aria-label="Send message">
              <Icon name="arrow" size={17} />
            </button>
          </div>
        </form>
        <div className="composer-shortcut">Press <kbd>↵</kbd> to send <span>·</span> <kbd>Shift ↵</kbd> for a new line</div>
      </div>
    </aside>
  );
}
