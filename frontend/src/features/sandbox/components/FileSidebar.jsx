import Icon from "../../../shared/components/Icon.jsx";

export default function FileSidebar({ state, fileGroups, actions }) {
  return (
    <aside className={`file-sidebar ${state.mobileFilesOpen ? "mobile-open" : ""}`}>
      <div className="sidebar-heading">
        <span>PROJECT FILES</span>
        <button className="tiny-icon" title="Refresh files" onClick={actions.refreshFiles}>
          <Icon name="refresh" size={14} />
        </button>
      </div>
      <div className="file-tree">
        <div className="tree-root"><span className="tree-chevron">⌄</span><span className="folder-icon">▰</span> workspace</div>
        {Object.entries(fileGroups).sort(([a], [b]) => a.localeCompare(b)).map(([folder, items]) => (
          <div className="tree-group" key={folder}>
            {folder !== "root" && <div className="tree-folder"><span className="tree-chevron">⌄</span><span className="folder-icon">▰</span>{folder}</div>}
            {items.map((file) => (
              <button key={file} className={`tree-file ${state.selectedFile === file ? "selected" : ""}`} onClick={() => actions.selectFile(file)}>
                <Icon name="file" size={14} />
                <span>{file.split("/").pop()}</span>
                {state.selectedFile === file && <span className="selected-dot" />}
              </button>
            ))}
          </div>
        ))}
        {!state.files.length && <div className="file-loading">Loading files…</div>}
      </div>
      <div className="sidebar-bottom">
        <div className="runtime-icon"><Icon name="command" size={16} /></div>
        <div><strong>Node.js 22</strong><small>Vite · React · Tailwind</small></div>
        <span className="online-dot" />
      </div>
    </aside>
  );
}
