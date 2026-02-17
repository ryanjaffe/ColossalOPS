import React from "react";

import { Link } from "react-router-dom";

const USERS = [
  { id: "u-001", name: "Jenna Tran", role: "learner", team: "Finance Ops" },
  { id: "u-002", name: "Marco Ruiz", role: "author", team: "Service Desk" },
  { id: "u-003", name: "Avery Patel", role: "admin", team: "Platform" }
];

function AdminUsersPage() {
  return (
    <>
      <div className="panel-label">WORKSPACE</div>
      <h1>Admin Users</h1>
      <p>Baseline users and team mapping surface for role governance.</p>
      <div className="module-link-list admin-nav-links">
        <Link className="route-link" to="/admin/content">Content</Link>
        <Link className="route-link" to="/admin/users">Users</Link>
        <Link className="route-link" to="/admin/roles">Roles</Link>
        <Link className="route-link" to="/admin/integrations">Integrations</Link>
        <Link className="route-link" to="/admin/analytics">Analytics</Link>
      </div>

      <div className="workspace-cards">
        <article className="console-card">
          <h2>User Directory</h2>
          <ul className="admin-content-list">
            {USERS.map((user) => (
              <li key={user.id}>
                <div>
                  <strong>{user.name}</strong>
                  <p className="inline-status">{user.team}</p>
                </div>
                <span className="search-facet">{user.role}</span>
              </li>
            ))}
          </ul>
        </article>
      </div>
    </>
  );
}

export default AdminUsersPage;
