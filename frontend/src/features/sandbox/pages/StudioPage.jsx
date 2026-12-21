import Icon from "../../../shared/components/Icon.jsx";
import ChatPanel from "../../assistant/components/ChatPanel.jsx";
import FileSidebar from "../components/FileSidebar.jsx";
import TerminalPanel from "../components/TerminalPanel.jsx";

export default function StudioPage({ sandboxFeature, assistantFeature, onBackToProjects, onNavigateHome }) {
  const { state, fileGroups, actions } = sandboxFeature;
  const assistant = assistantFeature;

  return (
    <main className="studio-shell">
      <header className="studio-topbar">
        <div className="topbar-left">
          <a
            className="brand studio-brand"
            href="/"
            onClick={(event) => {
              if (!onNavigateHome) return;
              event.preventDefault();
              onNavigateHome();
            }}
          >
            <span className="brand-mark"><Icon name="spark" size={17} /></span>
            meld<span className="brand-period">.</span>
          </a>
          <span className="topbar-divider" />
          <button className="project-label project-return" onClick={onBackToProjects} title="Back to projects">
            {state.sandbox.projectTitle || "Project"}
          </button>
        </div>
        <div className="topbar-right">
          <div className="sandbox-state"><span className="status-dot" /> Sandbox running</div>
          <button className="icon-button mobile-files-toggle" aria-label="Toggle files" onClick={actions.toggleMobileFiles}>
            <Icon name="menu" />
          </button>
          <button className="topbar-share" onClick={actions.openPreview}><Icon name="external" size={15} /> Open preview</button>
          <button className="avatar">M</button>
        </div>
      </header>
      <div className="studio-body">
        <FileSidebar state={state} fileGroups={fileGroups} actions={actions} />
        <section className="main-workspace">
          <div className="workspace-tabs">
            <button className={`workspace-tab ${state.activeTab === "preview" ? "active" : ""}`} onClick={() => actions.setActiveTab("preview")}>
              <Icon name="eye" size={15} /> Preview
            </button>
            <button className={`workspace-tab ${state.activeTab === "code" ? "active" : ""}`} onClick={() => actions.setActiveTab("code")}>
              <Icon name="code" size={15} /> Code <span className="tab-file-name">{state.selectedFile.split("/").pop()}</span>
            </button>
            <div className="workspace-tabs-spacer" />
            <span className="preview-live"><span className="status-dot" /> Live</span>
            <button className="tiny-icon" title="Refresh preview" onClick={actions.refreshPreview}><Icon name="refresh" size={15} /></button>
          </div>
          <div className="workspace-canvas">
            {state.activeTab === "preview" ? (
              <iframe
                key={state.previewKey}
                className="preview-frame"
                src={`${state.sandbox.previewUrl}${state.previewKey ? `?v=${state.previewKey}` : ""}`}
                title="Live sandbox preview"
              />
            ) : (
              <div className="code-view">
                <div className="code-breadcrumb">
                  <Icon name="file" size={14} /><span>{state.selectedFile}</span><span className="read-only-tag">READ ONLY</span>
                </div>
                <pre><code>{state.fileContent || "Loading file…"}</code></pre>
              </div>
            )}
          </div>
          <TerminalPanel state={state} actions={actions} />
        </section>
        <ChatPanel state={assistant.state} actions={assistant.actions} />
      </div>
    </main>
  );
}
