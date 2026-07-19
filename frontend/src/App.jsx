import { useEffect, useState } from "react";
import Header from "./components/Header.jsx";
import HomeScreen from "./components/HomeScreen.jsx";
import FilieresScreen from "./components/FilieresScreen.jsx";
import ResultScreen from "./components/ResultScreen.jsx";
import LoginScreen from "./components/LoginScreen.jsx";
import AdminDashboard from "./components/AdminDashboard.jsx";
import { fetchDomaines, fetchDomaine, rechercher, fetchCurrentUser, logoutUser } from "./api.js";

export default function App() {
  const [ecran, setEcran] = useState("home"); // home | filieres | result | login | admin-dashboard
  const [domaines, setDomaines] = useState([]);
  const [domaineActif, setDomaineActif] = useState(null);
  const [filiereChoisie, setFiliereChoisie] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    fetchDomaines()
      .then(setDomaines)
      .catch((e) => setErreur(e.message))
      .finally(() => setChargement(false));

    fetchCurrentUser()
      .then((data) => {
        if (data && data.username) {
          const userObj = { username: data.username, isStaff: data.is_staff };
          setCurrentUser(userObj);
          if (userObj.isStaff) {
            setEcran("admin-dashboard");
          }
        }
      })
      .catch((err) => console.error("Session check failed", err));
  }, []);

  function retourAccueil() {
    setEcran("home");
    setDomaineActif(null);
    setFiliereChoisie(null);
    // Rafraîchir la liste principale pour voir les modifs admin
    fetchDomaines()
      .then(setDomaines)
      .catch((e) => console.error("Refresh failed", e));
  }

  async function ouvrirDomaine(slug) {
    try {
      const detail = await fetchDomaine(slug);
      setDomaineActif(detail);
      setEcran("filieres");
    } catch (e) {
      alert("Erreur lors du chargement du domaine: " + e.message);
    }
  }

  async function lancerRecherche(q) {
    try {
      const resultats = await rechercher(q);
      setDomaines(resultats);
    } catch (e) {
      alert("Erreur lors de la recherche: " + e.message);
    }
  }

  function choisirFiliere(filiere) {
    setFiliereChoisie(filiere);
    setEcran("result");
  }

  async function handleLogout() {
    try {
      await logoutUser();
    } catch (e) {
      console.warn("API logout call failed:", e);
    }
    // Clear local session state regardless of connection issues
    setCurrentUser(null);
    retourAccueil();
  }

  function handleLoginSuccess(username, isStaff) {
    setCurrentUser({ username, isStaff });
    if (isStaff) {
      setEcran("admin-dashboard");
    } else {
      setEcran("home");
    }
  }


  function rediriger(cible) {
    if (cible === "home") {
      retourAccueil();
    } else {
      setEcran(cible);
    }
  }

  const breadcrumb = [];
  if (domaineActif && (ecran === "filieres" || ecran === "result")) {
    breadcrumb.push({
      label: `${domaineActif.icone} ${domaineActif.nom}`,
      onClick: () => setEcran("filieres"),
    });
  }
  if (filiereChoisie && ecran === "result") {
    breadcrumb.push({ label: filiereChoisie.nom, onClick: () => {} });
  }

  if (chargement) {
    return (
      <>
        <Header breadcrumb={[]} onNavigate={rediriger} currentUser={currentUser} onLogout={handleLogout} />
        <div className="etat-info">Chargement des domaines…</div>
      </>
    );
  }

  if (erreur && domaines.length === 0) {
    return (
      <>
        <Header breadcrumb={[]} onNavigate={rediriger} currentUser={currentUser} onLogout={handleLogout} />
        <div className="etat-info">
          ⚠️ Impossible de contacter l'API ({erreur}). Vérifie que le serveur Django tourne
          sur http://127.0.0.1:8000.
        </div>
      </>
    );
  }

  return (
    <>
      <Header breadcrumb={breadcrumb} onNavigate={rediriger} currentUser={currentUser} onLogout={handleLogout} />

      {ecran === "home" && (
        <HomeScreen domaines={domaines} onSearch={lancerRecherche} onOpenDomaine={ouvrirDomaine} />
      )}

      {ecran === "filieres" && (
        <FilieresScreen domaine={domaineActif} onRetour={retourAccueil} onChoisir={choisirFiliere} />
      )}

      {ecran === "result" && (
        <ResultScreen filiere={filiereChoisie} onRecommencer={retourAccueil} />
      )}

      {ecran === "login" && (
        <LoginScreen onLoginSuccess={handleLoginSuccess} onRetour={retourAccueil} />
      )}

      {ecran === "admin-dashboard" && (
        <AdminDashboard onRetour={retourAccueil} />
      )}
    </>
  );
}


