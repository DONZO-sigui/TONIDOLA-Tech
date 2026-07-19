export default function Header({ breadcrumb, onNavigate, currentUser, onLogout }) {
  return (
    <header>
      <div className="header-left" style={{ display: "flex", alignItems: "center", gap: "2rem" }}>
        <div className="logo" onClick={() => onNavigate("home")} style={{ cursor: "pointer" }}>
          Oriente<span>Guinée</span>
          <span className="badge-beta">Bêta</span>
        </div>
        <div id="breadcrumb">
          {breadcrumb.length > 0 && (
            <>
              <span onClick={() => onNavigate("home")}>Accueil</span>
              {breadcrumb.map((item, i) => (
                <span key={i}>
                  {" › "}
                  <span onClick={item.onClick}>{item.label}</span>
                </span>
              ))}
            </>
          )}
        </div>
      </div>
      <div className="header-right">
        {currentUser ? (
          <div className="user-info">
            <span>👋 {currentUser.username}</span>
            <button className="logout-btn" onClick={onLogout}>Déconnexion</button>
          </div>
        ) : (
          <button className="login-btn" onClick={() => onNavigate("login")}>Connexion</button>
        )}
      </div>
    </header>
  );
}



