import { useState } from "react";
import { loginUser, registerUser } from "../api.js";

export default function LoginScreen({ onLoginSuccess, onRetour }) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [erreur, setErreur] = useState("");
  const [chargement, setChargement] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setErreur("");

    if (!username.trim() || !password) {
      setErreur("Veuillez remplir tous les champs.");
      return;
    }

    if (!isLogin && password !== confirmPassword) {
      setErreur("Les mots de passe ne correspondent pas.");
      return;
    }

    setChargement(true);
    try {
      if (isLogin) {
        const data = await loginUser(username.trim(), password);
        onLoginSuccess(data.username, data.is_staff);
      } else {
        const data = await registerUser(username.trim(), password);
        onLoginSuccess(data.username, data.is_staff);
      }
    } catch (e) {
      setErreur(e.message);
    } finally {
      setChargement(false);
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <button className="close-auth-btn" onClick={onRetour}>
          ✕
        </button>
        <h2>{isLogin ? "Espace Conseiller / Bachelier" : "Créer un compte Bachelier"}</h2>
        <p className="auth-subtitle">
          {isLogin
            ? "Connecte-toi pour sauvegarder tes choix d'orientation"
            : "Inscris-toi gratuitement pour accéder au guide complet"}
        </p>

        {erreur && <div className="auth-error">⚠️ {erreur}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="username">Nom d'utilisateur</label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Ex : bachelier24"
              disabled={chargement}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Mot de passe</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              disabled={chargement}
              required
            />
          </div>

          {!isLogin && (
            <div className="form-group">
              <label htmlFor="confirmPassword">Confirmer le mot de passe</label>
              <input
                type="password"
                id="confirmPassword"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                disabled={chargement}
                required
              />
            </div>
          )}

          <button type="submit" className="auth-submit-btn" disabled={chargement}>
            {chargement ? "Chargement..." : isLogin ? "Se connecter" : "Créer mon compte"}
          </button>
        </form>

        <div className="auth-toggle">
          {isLogin ? (
            <p>
              Nouveau ici ?{" "}
              <span onClick={() => { setIsLogin(false); setErreur(""); }}>
                Créer un compte
              </span>
            </p>
          ) : (
            <p>
              Déjà inscrit ?{" "}
              <span onClick={() => { setIsLogin(true); setErreur(""); }}>
                Se connecter
              </span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
