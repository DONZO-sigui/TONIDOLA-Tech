import { useState } from "react";

const ONGLETS = [
  { id: "desc", label: "📖 Description" },
  { id: "competences", label: "🎯 Compétences" },
  { id: "metiers", label: "💼 Métiers" },
  { id: "etablissements", label: "🏛️ Établissements" },
];

export default function FiliereItem({ filiere, onChoisir }) {
  const [ouvert, setOuvert] = useState(false);
  const [onglet, setOnglet] = useState("desc");

  return (
    <div className={`filiere-item ${ouvert ? "open" : ""}`}>
      <div className="filiere-header" onClick={() => setOuvert(!ouvert)}>
        <div className="filiere-header-left">
          <div className="filiere-dot"></div>
          <div>
            <div className="filiere-name">{filiere.nom}</div>
            <div className="filiere-tagline">{filiere.accroche}</div>
          </div>
        </div>
        <div className="filiere-chevron">▾</div>
      </div>

      <div className="filiere-detail">
        <div className="filiere-tabs">
          {ONGLETS.map((o) => (
            <div
              key={o.id}
              className={`ftab ${onglet === o.id ? "active" : ""}`}
              onClick={() => setOnglet(o.id)}
            >
              {o.label}
            </div>
          ))}
        </div>

        {onglet === "desc" && (
          <div className="ftab-panel active">
            <p className="desc-text">{filiere.description}</p>
            <button className="choose-btn" onClick={() => onChoisir(filiere)}>
              ✅ Choisir cette filière
            </button>
          </div>
        )}

        {onglet === "competences" && (
          <div className="ftab-panel active">
            <div className="skills-list">
              {filiere.competences.map((c) => (
                <span key={c.id} className="skill-tag">
                  ✓ {c.texte}
                </span>
              ))}
            </div>
            <button className="choose-btn" onClick={() => onChoisir(filiere)}>
              ✅ Choisir cette filière
            </button>
          </div>
        )}

        {onglet === "metiers" && (
          <div className="ftab-panel active">
            <div className="metiers-grid">
              {filiere.metiers.map((m) => (
                <div key={m.id} className="metier-card">
                  <strong>{m.nom}</strong>
                  <span>💰 {m.salaire}</span>
                </div>
              ))}
            </div>
            <button className="choose-btn" style={{ marginTop: "1.2rem" }} onClick={() => onChoisir(filiere)}>
              ✅ Choisir cette filière
            </button>
          </div>
        )}

        {onglet === "etablissements" && (
          <div className="ftab-panel active">
            <div className="univ-list">
              {filiere.etablissements.map((u) => (
                <div key={u.id} className="univ-item">
                  <div className="univ-badge">{u.icone}</div>
                  <div className="univ-info">
                    <strong>{u.nom}</strong>
                    <span>📍 {u.ville}</span>
                  </div>
                  <div className="univ-type">{u.type}</div>
                </div>
              ))}
            </div>
            <button className="choose-btn" style={{ marginTop: "1.2rem" }} onClick={() => onChoisir(filiere)}>
              ✅ Je choisis cette filière
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
