const BASE_URL = "/api";

async function getJSON(url) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Erreur API (${res.status}) sur ${url}`);
  }
  return res.json();
}

export function fetchDomaines() {
  return getJSON(`${BASE_URL}/domaines/`);
}

export function fetchDomaine(slug) {
  return getJSON(`${BASE_URL}/domaines/${slug}/`);
}

export function rechercher(q) {
  const params = q ? `?q=${encodeURIComponent(q)}` : "";
  return getJSON(`${BASE_URL}/recherche/${params}`);
}

export async function fetchCurrentUser() {
  return getJSON(`${BASE_URL}/auth/me/`);
}

export async function loginUser(username, password) {
  const res = await fetch(`${BASE_URL}/auth/login/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `Erreur de connexion (${res.status})`);
  }
  return res.json();
}

export async function registerUser(username, password) {
  const res = await fetch(`${BASE_URL}/auth/register/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `Erreur d'inscription (${res.status})`);
  }
  return res.json();
}

export async function logoutUser() {
  const res = await fetch(`${BASE_URL}/auth/logout/`, {
    method: "POST",
  });
  if (!res.ok) {
    throw new Error(`Erreur de déconnexion (${res.status})`);
  }
  return res.json();
}

export async function createDomaine(domaineData) {
  const res = await fetch(`${BASE_URL}/domaines/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(domaineData),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Erreur de création du domaine (${res.status})`);
  }
  return res.json();
}

export async function updateDomaine(slug, domaineData) {
  const res = await fetch(`${BASE_URL}/domaines/${slug}/`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(domaineData),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Erreur de modification du domaine (${res.status})`);
  }
  return res.json();
}

export async function deleteDomaine(slug) {
  const res = await fetch(`${BASE_URL}/domaines/${slug}/`, {
    method: "DELETE",
  });
  if (!res.ok) {
    throw new Error(`Erreur de suppression du domaine (${res.status})`);
  }
  return true;
}

export async function createFiliere(filiereData) {
  const res = await fetch(`${BASE_URL}/filieres/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(filiereData),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Erreur de création de la filière (${res.status})`);
  }
  return res.json();
}

export async function updateFiliere(slug, filiereData) {
  const res = await fetch(`${BASE_URL}/filieres/${slug}/`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(filiereData),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Erreur de modification de la filière (${res.status})`);
  }
  return res.json();
}

export async function deleteFiliere(slug) {
  const res = await fetch(`${BASE_URL}/filieres/${slug}/`, {
    method: "DELETE",
  });
  if (!res.ok) {
    throw new Error(`Erreur de suppression de la filière (${res.status})`);
  }
  return true;
}


