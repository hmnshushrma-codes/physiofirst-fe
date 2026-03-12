export default function Nav({ isAdmin, onLogout }) {
  return (
    <nav className="nav">
      <div className="nav-inner">
        <a href="/" className="nav-logo"><span>Physio</span>First</a>
        <div style={{ display: "flex", alignItems: "center", gap: ".75rem" }}>
          {isAdmin && <span className="nav-tag" style={{ background: "#fef2f2", color: "#ef4444" }}>Admin</span>}
          {!isAdmin && <span className="nav-tag">Book Online</span>}
        </div>
      </div>
    </nav>
  );
}
