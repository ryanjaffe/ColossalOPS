import React from "react";

const THEME_OPTIONS = [
  { id: "phosphor", label: "Phosphor" },
  { id: "amber", label: "Amber" },
  { id: "cyan", label: "Cyan" }
];

function AppShell({
  areas,
  pinned,
  activeArea,
  onAreaChange,
  drawerTabs,
  activeDrawerTab,
  onDrawerTabChange,
  drawerItems,
  breadcrumb,
  theme,
  onThemeChange,
  reducedMotion,
  onReducedMotionChange,
  onCallMode,
  onOnCallModeChange,
  commandValue,
  onCommandChange,
  onCommandSubmit,
  commandStatus,
  commandInputRef,
  role,
  onRoleChange,
  children
}) {
  return (
    <div className="shell-grid">
      <aside className="panel-bay bezel-frame">
        <header className="panel-label">STATION</header>
        <nav className="panel-nav" aria-label="Primary">
          {areas.map((area) => (
            <button
              key={area}
              type="button"
              className={`nav-item ${activeArea === area ? "is-active" : ""}`}
              aria-current={activeArea === area ? "page" : undefined}
              onClick={() => onAreaChange(area)}
            >
              <span className="status-lamp" aria-hidden="true" />
              <span>{area}</span>
            </button>
          ))}
        </nav>

        <section className="pinned-zone">
          <h2 className="panel-subtitle">PINNED</h2>
          {pinned.map((item) => (
            <button key={item} type="button" className="pinned-item">
              {item}
            </button>
          ))}
        </section>
      </aside>

      <header className="command-bar bezel-frame">
        <div className="breadcrumb">{breadcrumb}</div>
        <form className="command-form" onSubmit={onCommandSubmit}>
          <label className="command-input-wrap" htmlFor="command-input">
            <span className="prompt">&gt;</span>
            <input
              id="command-input"
              ref={commandInputRef}
              className="command-input"
              type="text"
              aria-label="Command bar search"
              placeholder="search docs, runbooks, tools, and labs"
              value={commandValue}
              onChange={(event) => onCommandChange(event.target.value)}
            />
          </label>
          {commandStatus ? <p className="command-status">{commandStatus}</p> : null}
        </form>
        <div className="top-controls">
          <label className="toggle-wrap">
            <span>Role</span>
            <select
              className="role-select"
              value={role}
              onChange={(event) => onRoleChange(event.target.value)}
              aria-label="Current role"
            >
              <option value="learner">learner</option>
              <option value="author">author</option>
              <option value="admin">admin</option>
            </select>
          </label>
          <label className="toggle-wrap">
            <input
              type="checkbox"
              checked={reducedMotion}
              onChange={(event) => onReducedMotionChange(event.target.checked)}
            />
            <span>Reduced Motion</span>
          </label>
          <label className="toggle-wrap">
            <input
              type="checkbox"
              checked={onCallMode}
              onChange={(event) => onOnCallModeChange(event.target.checked)}
            />
            <span>On-Call</span>
          </label>
          <div className="theme-switch" role="group" aria-label="Theme">
            {THEME_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                className={`theme-chip ${theme === option.id ? "is-active" : ""}`}
                onClick={() => onThemeChange(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="workspace bezel-frame">
        {children}
      </main>

      <aside className="instruments-drawer bezel-frame" aria-label="Instruments Drawer">
        <div className="panel-label">INSTRUMENTS</div>
        <div className="drawer-tabs" role="tablist" aria-label="Drawer Tabs">
          {drawerTabs.map((tab) => (
            <button
              key={tab}
              type="button"
              id={`drawer-tab-${tab.toLowerCase()}`}
              role="tab"
              aria-selected={tab === activeDrawerTab}
              aria-controls={`drawer-panel-${tab.toLowerCase()}`}
              className={`drawer-tab ${tab === activeDrawerTab ? "is-active" : ""}`}
              onClick={() => onDrawerTabChange(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
        <ul
          className="drawer-list"
          id={`drawer-panel-${activeDrawerTab.toLowerCase()}`}
          role="tabpanel"
          aria-labelledby={`drawer-tab-${activeDrawerTab.toLowerCase()}`}
        >
          {drawerItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </aside>
    </div>
  );
}

export default AppShell;
