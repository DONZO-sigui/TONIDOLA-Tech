import { useState } from "react";
import FiliereItem from "./FiliereItem.jsx";

export default function FilieresScreen({ domaine, onRetour, onChoisir }) {
  const [filtre, setFiltre] = useState("all");

  if (!domaine) return null;

  const liste =
    filtre === "all" ? domaine.filieres : domaine.filieres.filter((f) => f.slug === filtre);

  return (
    <div id="screen-filieres" className="screen active">
      <div className="filieres-header">
        <div className="filieres-header-inner">
          <button className="back-btn" onClick={onRetour}>
            ← Retour à l'accueil
          </button>
          <div className="filieres-title-row">
            <span className="domain-icon-big">{domaine.icone}</span>
            <div>
              <div className="section-title" style={{ marginBottom: 0 }}>{domaine.nom}</div>
              <div className="section-sub" style={{ marginBottom: 0 }}>{domaine.description}</div>
            </div>
          </div>
          <div className="tab-bar">
            <div className={`tab ${filtre === "all" ? "active" : ""}`} onClick={() => setFiltre("all")}>
              Toutes ({domaine.filieres.length})
            </div>
            {domaine.filieres.map((f) => (
              <div
                key={f.slug}
                className={`tab ${filtre === f.slug ? "active" : ""}`}
                onClick={() => setFiltre(f.slug)}
              >
                {f.nom.split(" ")[0]}…
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="filieres-body">
        {liste.map((f) => (
          <FiliereItem key={f.slug} filiere={f} onChoisir={onChoisir} />
        ))}
      </div>
    </div>
  );
}
