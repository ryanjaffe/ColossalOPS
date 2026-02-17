import React from "react";
import { Link } from "react-router-dom";

const ROLE_CAPABILITIES = [
  {
    role: "learner",
    capabilities: ["Learning module access", "Lab runs", "Evidence and export"]
  },
  {
    role: "author",
    capabilities: ["Learner capabilities", "Draft content editing", "Review submissions"]
  },
  {
    role: "admin",
    capabilities: ["Author capabilities", "Publish/archive transitions", "User and role admin"]
  }
];

function AdminRolesPage() {
  return (
    <>
      <div className="panel-label">WORKSPACE</div>
      <h1>Admin Roles</h1>
      <p>Role capability matrix and baseline RBAC policy surface.</p>
      <div className="module-link-list admin-nav-links">
        <Link className="route-link" to="/admin/content">Content</Link>
        <Link className="route-link" to="/admin/users">Users</Link>
        <Link className="route-link" to="/admin/roles">Roles</Link>
        <Link className="route-link" to="/admin/integrations">Integrations</Link>
        <Link className="route-link" to="/admin/analytics">Analytics</Link>
      </div>

      <div className="workspace-cards">
        <article className="console-card">
          <h2>Role Matrix</h2>
          <ul className="admin-content-list">
            {ROLE_CAPABILITIES.map((entry) => (
              <li key={entry.role}>
                <div>
                  <strong>{entry.role}</strong>
                  <ul className="doc-list">
                    {entry.capabilities.map((capability) => (
                      <li key={capability}>{capability}</li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ul>
        </article>
      </div>
    </>
  );
}

export default AdminRolesPage;
