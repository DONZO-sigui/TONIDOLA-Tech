import { useState } from "react";

export default function HomeScreen({ domaines, onSearch, onOpenDomaine }) {
  const [query, setQuery] = useState("");

  const nbFilieres = domaines.reduce((sum, d) => sum + (d.nb_filieres || 0), 0);

  function lancerRecherche(value) {
    setQuery(value);
    onSearch(value);
  }

  return (
    <div id="screen-home" className="screen active">
      <div className="hero">
        <div className="hero-eyebrow">🇬🇳 Guide d'Orientation pour les Bacheliers</div>
        <h1>
          Trouve la filière qui va <em>changer ta vie</em>
        </h1>
        <p>
          Explore les domaines, comprends les métiers qui t'attendent, puis choisis
          ton département et l'université qui te correspond.
        </p>
        <div className="search-bar">
          <input
            type="text"
            placeholder="Ex : informatique, médecine, droit…"
            value={query}
            onChange={(e) => lancerRecherche(e.target.value)}
          />
          <button onClick={() => lancerRecherche(query)}>🔍 Chercher</button>
        </div>
      </div>

      <div className="stats-strip">
        <div className="stat">
          <div className="stat-num">{domaines.length}</div>
          <div className="stat-label">Domaines</div>
        </div>
        <div className="stat">
          <div className="stat-num">{nbFilieres}+</div>
          <div className="stat-label">Filières</div>
        </div>
      </div>

      <div className="domains-section">
        <div className="section-title">Explore par domaine</div>
        <div className="section-sub">Clique sur un domaine pour voir ses filières</div>
        <div className="domains-grid">
          {domaines.length === 0 && (
            <div className="etat-info">
              🔍 Aucun résultat. Essaie "informatique" ou "médecine".
            </div>
          )}
          {domaines.map((d) => (
            <div
              key={d.slug}
              className="domain-card"
              style={{ "--accent": d.couleur_accent }}
              onClick={() => onOpenDomaine(d.slug)}
            >
              <span className="domain-icon">{d.icone}</span>
              <h3>{d.nom}</h3>
              <p>{d.description}</p>
              <span className="domain-count">
                {d.nb_filieres} filière{d.nb_filieres > 1 ? "s" : ""}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
