# OrienteGuinée

Guide d'orientation post-bac pour les bacheliers guinéens : domaines → filières →
compétences, métiers (avec salaires), établissements.

## Backend (Django + DRF)

```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows : venv\Scripts\activate
pip install -r requirements.txt

python manage.py makemigrations orientation
python manage.py migrate
python manage.py createsuperuser   # pour te connecter à /admin/

python manage.py runserver
```

- API : http://127.0.0.1:8000/api/domaines/
- Admin : http://127.0.0.1:8000/admin/ — c'est ici que tu saisis les domaines,
  filières, compétences, métiers et établissements (via les formulaires imbriqués
  sur la page d'une filière).

## Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

- App : http://localhost:5173
- Le frontend appelle `/api/...`, redirigé automatiquement vers Django en dev
  (voir `vite.config.js`).

## Endpoints API

| Méthode | URL                          | Description                                   |
|---------|------------------------------|------------------------------------------------|
| GET     | `/api/domaines/`             | Liste des domaines (page d'accueil)            |
| GET     | `/api/domaines/<slug>/`      | Un domaine + toutes ses filières détaillées    |
| GET     | `/api/recherche/?q=...`      | Recherche dans domaines/filières/métiers       |

## Ordre de saisie recommandé dans l'admin

1. Crée un **Domaine** (nom, icône emoji, description, couleur d'accent).
2. Ouvre-le, ajoute une **Filière**.
3. Sur la page de la filière : ajoute ses **compétences**, **métiers** (avec
   salaire) et **établissements** dans les tableaux en bas de page.
