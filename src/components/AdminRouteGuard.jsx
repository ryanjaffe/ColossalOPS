import React from "react";
import { Link } from "react-router-dom";
import { canAccessAdmin } from "../lib/rbac";

function AdminRouteGuard({ role, children }) {
  if (canAccessAdmin(role)) {
    return children;
  }

  return (
    <>
      <div className="panel-label">WORKSPACE</div>
      <h1>Admin Access Denied</h1>
      <p>Your current role does not allow admin console access.</p>
      <div className="workspace-cards">
        <article className="console-card">
          <h2>Required Role</h2>
          <p>`admin` role is required for this route.</p>
        </article>
        <article className="console-card">
          <h2>Return</h2>
          <p>
            <Link className="route-link" to="/learning/module/networking-primitives">
              Return to Learning
            </Link>
          </p>
        </article>
      </div>
    </>
  );
}

export default AdminRouteGuard;
