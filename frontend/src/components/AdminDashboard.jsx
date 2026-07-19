import { useState, useEffect } from "react";
import {
  fetchDomaines,
  fetchDomaine,
  createDomaine,
  updateDomaine,
  deleteDomaine,
  createFiliere,
  updateFiliere,
  deleteFiliere,
} from "../api.js";

export default function AdminDashboard({ onRetour }) {
  const [domaines, setDomaines] = useState([]);
  const [domaineActif, setDomaineActif] = useState(null);
  const [filiereActive, setFiliereActive] = useState(null);
  const [erreur, setErreur] = useState("");
  const [chargement, setChargement] = useState(false);

  // Form states for Domaine
  const [domNom, setDomNom] = useState("");
  const [domSlug, setDomSlug] = useState("");
  const [domIcone, setDomIcone] = useState("");
  const [domDesc, setDomDesc] = useState("");
  const [domCouleur, setDomCouleur] = useState("");
  const [isEditDom, setIsEditDom] = useState(false); // false = creation, true = modification

  // Form states for Filiere
  const [filNom, setFilNom] = useState("");
  const [filSlug, setFilSlug] = useState("");
  const [filAccroche, setFilAccroche] = useState("");
  const [filDesc, setFilDesc] = useState("");
  const [filCompetences, setFilCompetences] = useState([]);
  const [filMetiers, setFilMetiers] = useState([]);
  const [filEtablissements, setFilEtablissements] = useState([]);
  const [isEditFil, setIsEditFil] = useState(false);

  useEffect(() => {
    chargerDomaines();
  }, []);

  async function chargerDomaines() {
    setChargement(true);
    try {
      const data = await fetchDomaines();
      setDomaines(data);
    } catch (e) {
      setErreur("Erreur lors de la récupération des domaines");
    } finally {
      setChargement(false);
    }
  }

  async function rafraichirDomaineActif(slug) {
    try {
      const detail = await fetchDomaine(slug);
      setDomaineActif(detail);
      // Synchronize in domain list in state
      setDomaines(prev => prev.map(d => d.slug === slug ? { ...d, nom: detail.nom, icone: detail.icone, description: detail.description, couleur_accent: detail.couleur_accent } : d));
    } catch (e) {
      console.error(e);
    }
  }

  // --- ACTIONS DOMAINE ---
  function preparerNouveauDomaine() {
    setDomNom("");
    setDomSlug("");
    setDomIcone("📁");
    setDomDesc("");
    setDomCouleur("#1a6b3a");
    setIsEditDom(false);
    setDomaineActif(null);
    setFiliereActive(null);
  }

  function preparerEditionDomaine(domaine) {
    setDomNom(domaine.nom);
    setDomSlug(domaine.slug);
    setDomIcone(domaine.icone);
    setDomDesc(domaine.description);
    setDomCouleur(domaine.couleur_accent || "#1a6b3a");
    setIsEditDom(true);
    setDomaineActif(domaine);
    setFiliereActive(null);
    // Charger le détail pour avoir ses filières
    rafraichirDomaineActif(domaine.slug);
  }

  async function handleSaveDomaine(e) {
    e.preventDefault();
    if (!domNom.trim() || !domSlug.trim()) {
      alert("Veuillez renseigner le nom et le slug.");
      return;
    }

    const payload = {
      nom: domNom.trim(),
      slug: domSlug.trim(),
      icone: domIcone.trim(),
      description: domDesc.trim(),
      couleur_accent: domCouleur,
      ordre: domaines.length + 1
    };

    try {
      if (isEditDom) {
        await updateDomaine(domaineActif.slug, payload);
        alert("Domaine modifié avec succès !");
      } else {
        await createDomaine(payload);
        alert("Domaine créé avec succès !");
      }
      preparerNouveauDomaine();
      chargerDomaines();
    } catch (e) {
      alert("Erreur lors de la sauvegarde : " + e.message);
    }
  }

  async function handleDeleteDomaine(slug) {
    if (!confirm("Voulez-vous vraiment supprimer ce domaine et TOUTES ses filières liées ?")) return;
    try {
      await deleteDomaine(slug);
      alert("Domaine supprimé !");
      preparerNouveauDomaine();
      chargerDomaines();
    } catch (e) {
      alert("Erreur de suppression : " + e.message);
    }
  }

  // --- ACTIONS FILIERE ---
  function preparerNouvelleFiliere() {
    if (!domaineActif) return;
    setFilNom("");
    setFilSlug("");
    setFilAccroche("");
    setFilDesc("");
    setFilCompetences([]);
    setFilMetiers([]);
    setFilEtablissements([]);
    setIsEditFil(false);
    setFiliereActive({});
  }

  async function preparerEditionFiliere(filiere) {
    setChargement(true);
    try {
      // Nous devons récupérer les détails de la filière depuis l'API pour charger compétences, métiers, établissements.
      // Mais attend, puisque l'API detail d'un Domaine inclut déjà toutes les filières complètes, nous pouvons la lire depuis domaineActif.
      const match = domaineActif.filieres.find(f => f.slug === filiere.slug);
      if (match) {
        setFilNom(match.nom);
        setFilSlug(match.slug);
        setFilAccroche(match.accroche || "");
        setFilDesc(match.description || "");
        setFilCompetences(match.competences ? match.competences.map(c => c.texte) : []);
        setFilMetiers(match.metiers ? match.metiers.map(m => ({ nom: m.nom, salaire: m.salaire })) : []);
        setFilEtablissements(match.etablissements ? match.etablissements.map(et => ({ nom: et.nom, ville: et.ville, type: et.type, icone: et.icone })) : []);
        setIsEditFil(true);
        setFiliereActive(match);
      }
    } catch (e) {
      alert("Erreur de chargement de la filière.");
    } finally {
      setChargement(false);
    }
  }

  async function handleSaveFiliere(e) {
    e.preventDefault();
    if (!filNom.trim() || !filSlug.trim() || !domaineActif) {
      alert("Veuillez renseigner le nom, le slug et s'assurer qu'un domaine est sélectionné.");
      return;
    }

    const payload = {
      nom: filNom.trim(),
      slug: filSlug.trim(),
      accroche: filAccroche.trim(),
      description: filDesc.trim(),
      domaine: domaineActif.id,
      competences: filCompetences.map(c => ({ texte: c })),
      metiers: filMetiers,
      etablissements: filEtablissements,
      ordre: domaineActif.filieres ? domaineActif.filieres.length + 1 : 1
    };

    try {
      if (isEditFil) {
        await updateFiliere(filiereActive.slug, payload);
        alert("Filière modifiée !");
      } else {
        await createFiliere(payload);
        alert("Filière créée !");
      }
      setFiliereActive(null);
      rafraichirDomaineActif(domaineActif.slug);
    } catch (e) {
      alert("Erreur lors de la sauvegarde de la filière : " + e.message);
    }
  }

  async function handleDeleteFiliere(slug) {
    if (!confirm("Supprimer cette filière ?")) return;
    try {
      await deleteFiliere(slug);
      alert("Filière supprimée !");
      setFiliereActive(null);
      rafraichirDomaineActif(domaineActif.slug);
    } catch (e) {
      alert("Erreur de suppression : " + e.message);
    }
  }

  return (
    <div className="admin-workspace">
      <div className="admin-header-strip">
        <h2>Tableau de Bord Administrateur ⚙️</h2>
        <button onClick={onRetour} className="close-admin-btn">
          Retour à l'accueil
        </button>
      </div>

      <div className="admin-layout">
        {/* COLONNE GAUCHE : LISTE DES DOMAINES */}
        <div className="admin-sidebar">
          <div className="sidebar-header">
            <h3>Domaines d'études</h3>
            <button className="add-action-btn" onClick={preparerNouveauDomaine}>
              ➕ Nouveau
            </button>
          </div>
          {chargement && <div className="admin-loading">Chargement des données...</div>}
          <div className="admin-list">
            {domaines.map(d => (
              <div
                key={d.slug}
                className={`admin-list-item ${domaineActif?.slug === d.slug ? "active" : ""}`}
                onClick={() => preparerEditionDomaine(d)}
              >
                <span className="item-icon">{d.icone}</span>
                <span className="item-name">{d.nom}</span>
              </div>
            ))}
          </div>
        </div>

        {/* COLONNE DROITE : FORMULAIRES ET EDITION */}
        <div className="admin-content">
          {/* SI FILIERE SELECTIONNEE */}
          {filiereActive ? (
            <div className="edit-card">
              <div className="edit-card-header">
                <h4>
                  {isEditFil ? `Modifier la filière : ${filNom}` : "Créer une nouvelle filière"}
                </h4>
                <button className="cancel-sub-btn" onClick={() => setFiliereActive(null)}>
                  ✕ Fermer filière
                </button>
              </div>

              <form onSubmit={handleSaveFiliere} className="admin-form">
                <div className="form-row-2">
                  <div className="form-group">
                    <label>Nom de la filière</label>
                    <input
                      type="text"
                      value={filNom}
                      onChange={e => setFilNom(e.target.value)}
                      placeholder="Ex: Génie Logiciel"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Slug unique</label>
                    <input
                      type="text"
                      value={filSlug}
                      onChange={e => setFilSlug(e.target.value)}
                      placeholder="genie-logiciel"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Accroche</label>
                  <input
                    type="text"
                    value={filAccroche}
                    onChange={e => setFilAccroche(e.target.value)}
                    placeholder="Deviens un expert de..."
                  />
                </div>

                <div className="form-group">
                  <label>Description du cursus</label>
                  <textarea
                    rows="3"
                    value={filDesc}
                    onChange={e => setFilDesc(e.target.value)}
                    placeholder="Contenu détaillé de la formation..."
                  />
                </div>

                {/* INLINE : COMPETENCES */}
                <div className="inline-manager">
                  <h5>Compétences acquises</h5>
                  <div className="inline-inputs-list">
                    {filCompetences.map((c, i) => (
                      <div key={i} className="inline-row">
                        <input
                          type="text"
                          value={c}
                          onChange={e =>
                            setFilCompetences(prev =>
                              prev.map((val, idx) => (idx === i ? e.target.value : val))
                            )
                          }
                          placeholder="Compétence..."
                        />
                        <button
                          type="button"
                          className="row-delete-btn"
                          onClick={() => setFilCompetences(prev => prev.filter((_, idx) => idx !== i))}
                        >
                          🗑️
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      className="add-inline-row-btn"
                      onClick={() => setFilCompetences(p => [...p, ""])}
                    >
                      ➕ Ajouter compétence
                    </button>
                  </div>
                </div>

                {/* INLINE : METIERS */}
                <div className="inline-manager">
                  <h5>Métiers & salaires</h5>
                  <div className="inline-inputs-list">
                    {filMetiers.map((m, i) => (
                      <div key={i} className="inline-row-2">
                        <input
                          type="text"
                          value={m.nom}
                          onChange={e =>
                            setFilMetiers(prev =>
                              prev.map((val, idx) => (idx === i ? { ...val, nom: e.target.value } : val))
                            )
                          }
                          placeholder="Métier..."
                        />
                        <input
                          type="text"
                          value={m.salaire}
                          onChange={e =>
                            setFilMetiers(prev =>
                              prev.map((val, idx) => (idx === i ? { ...val, salaire: e.target.value } : val))
                            )
                          }
                          placeholder="Salaire (ex: 4M - 8M GNF)"
                        />
                        <button
                          type="button"
                          className="row-delete-btn"
                          onClick={() => setFilMetiers(prev => prev.filter((_, idx) => idx !== i))}
                        >
                          🗑️
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      className="add-inline-row-btn"
                      onClick={() => setFilMetiers(p => [...p, { nom: "", salaire: "" }])}
                    >
                      ➕ Ajouter métier
                    </button>
                  </div>
                </div>

                {/* INLINE : UNIVERSITES */}
                <div className="inline-manager">
                  <h5>Établissements d'accueil en Guinée</h5>
                  <div className="inline-inputs-list">
                    {filEtablissements.map((et, i) => (
                      <div key={i} className="inline-grid-4">
                        <input
                          type="text"
                          value={et.nom}
                          onChange={e =>
                            setFilEtablissements(prev =>
                              prev.map((val, idx) => (idx === i ? { ...val, nom: e.target.value } : val))
                            )
                          }
                          placeholder="Nom université..."
                        />
                        <input
                          type="text"
                          value={et.ville}
                          onChange={e =>
                            setFilEtablissements(prev =>
                              prev.map((val, idx) => (idx === i ? { ...val, ville: e.target.value } : val))
                            )
                          }
                          placeholder="Ville..."
                        />
                        <select
                          value={et.type}
                          onChange={e =>
                            setFilEtablissements(prev =>
                              prev.map((val, idx) => (idx === i ? { ...val, type: e.target.value } : val))
                            )
                          }
                        >
                          <option value="Public">Public</option>
                          <option value="Privé">Privé</option>
                        </select>
                        <input
                          type="text"
                          value={et.icone}
                          onChange={e =>
                            setFilEtablissements(prev =>
                              prev.map((val, idx) => (idx === i ? { ...val, icone: e.target.value } : val))
                            )
                          }
                          placeholder="🎓"
                          style={{ width: "40px", textAlign: "center" }}
                        />
                        <button
                          type="button"
                          className="row-delete-btn"
                          onClick={() => setFilEtablissements(prev => prev.filter((_, idx) => idx !== i))}
                        >
                          🗑️
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      className="add-inline-row-btn"
                      onClick={() => setFilEtablissements(p => [...p, { nom: "", ville: "", type: "Public", icone: "🎓" }])}
                    >
                      ➕ Ajouter université
                    </button>
                  </div>
                </div>

                <div className="form-actions">
                  <button type="submit" className="save-btn">
                    💾 Sauvegarder la Filière
                  </button>
                  {isEditFil && (
                    <button
                      type="button"
                      className="delete-btn"
                      onClick={() => handleDeleteFiliere(filiereActive.slug)}
                    >
                      🗑️ Supprimer
                    </button>
                  )}
                </div>
              </form>
            </div>
          ) : (
            /* PAS DE FILIERE ACTIVE : EDIT DE DOMAINE */
            <div className="edit-card">
              <h4>{isEditDom ? `Modifier le domaine : ${domNom}` : "Créer un nouveau domaine"}</h4>

              <form onSubmit={handleSaveDomaine} className="admin-form">
                <div className="form-row-3">
                  <div className="form-group">
                    <label>Nom du domaine</label>
                    <input
                      type="text"
                      value={domNom}
                      onChange={e => setDomNom(e.target.value)}
                      placeholder="Sciences & Technologies"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Slug unique</label>
                    <input
                      type="text"
                      value={domSlug}
                      onChange={e => setDomSlug(e.target.value)}
                      placeholder="sciences-technologies"
                      required
                    />
                  </div>
                  <div className="form-group" style={{ width: "80px" }}>
                    <label>Icône (Émoji)</label>
                    <input
                      type="text"
                      value={domIcone}
                      style={{ fontSize: "1.2rem", textAlign: "center" }}
                      onChange={e => setDomIcone(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label>Couleur Accent (CSS / HEX)</label>
                    <input
                      type="color"
                      value={domCouleur}
                      onChange={e => setDomCouleur(e.target.value)}
                      style={{ height: "40px", padding: 0 }}
                    />
                  </div>
                  <div className="form-group">
                    <label>Description abrégée</label>
                    <input
                      type="text"
                      value={domDesc}
                      onChange={e => setDomDesc(e.target.value)}
                      placeholder="Description présentant le domaine..."
                    />
                  </div>
                </div>

                <div className="form-actions">
                  <button type="submit" className="save-btn">
                    💾 Sauvegarder le Domaine
                  </button>
                  {isEditDom && (
                    <button
                      type="button"
                      className="delete-btn"
                      onClick={() => handleDeleteDomaine(domaineActif.slug)}
                    >
                      🗑️ Supprimer
                    </button>
                  )}
                </div>
              </form>

              {/* SI C'EST EN MODIFICATION, ON AFFICHE AUSSI LES FILIERES DESSUS */}
              {isEditDom && domaineActif && (
                <div className="admin-filieres-section">
                  <div className="section-header">
                    <h5>Filières rattachées ({domaineActif.filieres?.length || 0})</h5>
                    <button type="button" className="add-sub-btn" onClick={preparerNouvelleFiliere}>
                      ➕ Ajouter filière
                    </button>
                  </div>
                  <div className="admin-sub-list">
                    {domaineActif.filieres?.map(f => (
                      <div key={f.slug} className="admin-sub-item">
                        <div className="sub-item-info">
                          <strong>{f.nom}</strong>
                          <span>{f.accroche}</span>
                        </div>
                        <button
                          type="button"
                          className="sub-item-edit-btn"
                          onClick={() => preparerEditionFiliere(f)}
                        >
                          ✏️ Modifier
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
