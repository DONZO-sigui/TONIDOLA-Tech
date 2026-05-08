// ============================================================
// sidebar.js — Sidebar + Header + Footer professionnels
// Inclure avec : <script src="sidebar.js"></script>
// ============================================================

(function () {

  const routes = window.location.pathname.split('/').filter(Boolean);
  const role = routes.includes('prof') ? 'prof'
             : routes.includes('admin') ? 'admin'
             : routes.includes('eleve') ? 'eleve'
             : 'public';
  const pageCourante = routes.pop() || 'dashboard.html';

  const menus = {
    admin: [
      { href: 'dashboard.html',             icon: 'fa-tachometer-alt',       label: 'Tableau de bord',       section: null },
      { href: null,                          icon: null,                       label: 'ÉLÈVES',                section: true },
      { href: 'ajouter-eleve.html',         icon: 'fa-user-plus',            label: 'Ajouter un élève',      section: null },
      { href: 'liste-eleves.html',          icon: 'fa-users',                label: 'Liste des élèves',      section: null },
      { href: null,                          icon: null,                       label: 'PERSONNEL',             section: true },
      { href: 'liste-professeurs.html',     icon: 'fa-user-tie',             label: 'Professeurs',           section: null },
      { href: 'matieres.html',              icon: 'fa-book-open',            label: 'Matières',              section: null },
      { href: null,                          icon: null,                       label: 'ADMINISTRATION',        section: true },
      { href: 'factures.html',              icon: 'fa-file-invoice-dollar',  label: 'Factures',              section: null },
      { href: 'annees-scolaires.html',      icon: 'fa-calendar-alt',         label: 'Années scolaires',      section: null },
      { href: 'statistiques-globales.html', icon: 'fa-chart-line',           label: 'Statistiques',          section: null },
      { href: null,                          icon: null,                       label: 'SYSTÈME',               section: true },
      { href: 'parametres.html',            icon: 'fa-sliders-h',            label: 'Paramètres',            section: null },
    ],
    prof: [
      { href: 'dashboard.html',         icon: 'fa-tachometer-alt',  label: 'Tableau de bord', section: null },
      { href: null,                     icon: null,                label: 'GESTION',        section: true },
      { href: 'saisie-notes.html',      icon: 'fa-pen',            label: 'Saisie des notes', section: null },
      { href: 'mes-classes.html',       icon: 'fa-users',          label: 'Mes classes',     section: null },
      { href: 'mes-matieres.html',      icon: 'fa-book',           label: 'Mes matières',    section: null },
      { href: 'statistiques-classes.html', icon: 'fa-chart-line',   label: 'Statistiques',    section: null },
      { href: 'absences.html',          icon: 'fa-user-times',     label: 'Absences',        section: null },
      { href: null,                     icon: null,                label: 'SYSTÈME',        section: true },
      { href: '../login.html',          icon: 'fa-sign-out-alt',   label: 'Déconnexion',     section: null }
    ],
    eleve: [
      { href: 'dashboard.html',         icon: 'fa-tachometer-alt',  label: 'Tableau de bord', section: null },
      { href: null,                     icon: null,                label: 'MON ESPACE',      section: true },
      { href: 'mes-bulletins.html',     icon: 'fa-file-alt',       label: 'Mes bulletins',   section: null },
      { href: 'bulletin-detail.html',   icon: 'fa-eye',            label: 'Détail bulletin', section: null },
      { href: '../login.html',          icon: 'fa-sign-out-alt',   label: 'Déconnexion',     section: null }
    ],
    public: [
      { href: 'index.html',             icon: 'fa-home',            label: 'Accueil',           section: null },
      { href: 'login.html',             icon: 'fa-right-to-bracket',label: 'Connexion',        section: null },
      { href: 'register.html',          icon: 'fa-user-plus',       label: 'Inscription',      section: null },
      { href: 'forgot-password.html',   icon: 'fa-key',             label: 'Mot de passe oublié', section: null }
    ]
  };

  const users = {
    admin: { name: 'Administrateur', role: 'Super Admin', avatar: 'AD' },
    prof:  { name: 'Professeur',   role: 'Enseignant',  avatar: 'PR' },
    eleve: { name: 'Élève',        role: 'Étudiant',    avatar: 'EL' },
    public:{ name: 'Visiteur',     role: 'Invité',      avatar: 'VS' }
  };

  const menuItems = menus[role] || menus.public;
  const currentUser = users[role] || users.public;
  const hasSidebar = role !== 'public';

  // ── Body class conventions ──
  document.body.classList.add('dynamic-layout');
  if (!hasSidebar) {
    document.body.classList.add('no-sidebar', 'public-page');
  }

  // ── Google Fonts ──
  const fontLink = document.createElement('link');
  fontLink.rel = 'stylesheet';
  fontLink.href = 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=DM+Sans:wght@300;400;500&display=swap';
  document.head.appendChild(fontLink);

  // ── Styles ──
  const style = document.createElement('style');
  style.textContent = `
    :root {
      --sidebar-w: 270px;
      --header-h: 62px;
      --bg-dark: #0d1117;
      --bg-card: #161b22;
      --bg-hover: #1f2937;
      --accent: #3b82f6;
      --accent-2: #06b6d4;
      --accent-glow: rgba(59,130,246,0.15);
      --red: #ef4444;
      --green: #10b981;
      --gold: #f59e0b;
      --text-primary: #f0f6ff;
      --text-muted: #6b7280;
      --text-section: #4b5563;
      --border: rgba(255,255,255,0.06);
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: 'DM Sans', system-ui, sans-serif;
      min-height: 100vh;
    }
    body:not(.public-page) {
      background: #f1f5f9;
      color: #1e293b;
    }
    body.public-page {
      padding-top: var(--header-h);
    }

    /* ══════════════ HEADER ══════════════ */
    .top-header {
      height: var(--header-h);
      background: var(--bg-dark);
      border-bottom: 1px solid var(--border);
      position: fixed; top: 0; left: 0; right: 0; z-index: 1100;
      display: flex; justify-content: space-between; align-items: center;
      padding: 0 1.5rem 0 calc(var(--sidebar-w) + 1.5rem);
      transition: padding 0.3s ease;
    }
    .no-sidebar .top-header {
      padding: 0 1.5rem;
    }
    .header-left { display: flex; align-items: center; gap: 1rem; }
    .menu-toggle {
      width: 38px; height: 38px; border-radius: 10px;
      background: var(--bg-hover); border: 1px solid var(--border);
      color: var(--text-primary); cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      font-size: 1rem; transition: all 0.2s;
    }
    .menu-toggle:hover { background: var(--accent); border-color: var(--accent); }
    .header-title {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 1rem; font-weight: 600; color: var(--text-primary);
      letter-spacing: 0.3px;
    }
    .header-title span { color: var(--accent); }

    .header-right { display: flex; align-items: center; gap: 0.75rem; }

    .header-icon-btn {
      width: 38px; height: 38px; border-radius: 10px;
      background: var(--bg-card); border: 1px solid var(--border);
      color: var(--text-muted); cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      font-size: 0.9rem; transition: all 0.2s; position: relative;
    }
    .header-icon-btn:hover { color: var(--text-primary); border-color: var(--accent); }
    .notif-dot {
      width: 8px; height: 8px; border-radius: 50%;
      background: var(--red); position: absolute; top: 6px; right: 6px;
      border: 2px solid var(--bg-dark);
    }

    .header-user {
      display: flex; align-items: center; gap: 0.6rem;
      padding: 0.4rem 0.8rem; border-radius: 10px;
      background: var(--bg-card); border: 1px solid var(--border);
      cursor: pointer; transition: all 0.2s;
    }
    .header-user:hover { border-color: var(--accent); }
    .user-avatar {
      width: 30px; height: 30px; border-radius: 8px;
      background: linear-gradient(135deg, var(--accent), var(--accent-2));
      display: flex; align-items: center; justify-content: center;
      font-size: 0.75rem; font-weight: 700; color: white;
      font-family: 'Plus Jakarta Sans', sans-serif;
    }
    .user-name {
      font-size: 0.85rem; font-weight: 600; color: var(--text-primary);
      font-family: 'Plus Jakarta Sans', sans-serif;
    }
    .user-role { font-size: 0.72rem; color: var(--text-muted); }

    /* ══════════════ SIDEBAR ══════════════ */
    .sidebar {
      width: var(--sidebar-w);
      height: 100vh;
      position: fixed; top: 0; left: 0; z-index: 1200;
      background: var(--bg-dark);
      border-right: 1px solid var(--border);
      display: flex; flex-direction: column;
      transition: transform 0.3s cubic-bezier(0.4,0,0.2,1);
      overflow: hidden;
    }

    /* Logo zone */
    .sidebar-logo {
      padding: 0 1.2rem;
      height: var(--header-h);
      display: flex; align-items: center; gap: 0.75rem;
      border-bottom: 1px solid var(--border);
      flex-shrink: 0;
    }
    .logo-icon {
      width: 36px; height: 36px; border-radius: 10px;
      background: linear-gradient(135deg, var(--accent), var(--accent-2));
      display: flex; align-items: center; justify-content: center;
      font-size: 1rem; color: white; flex-shrink: 0;
      box-shadow: 0 4px 12px rgba(59,130,246,0.35);
    }
    .logo-text { font-family: 'Plus Jakarta Sans', sans-serif; }
    .logo-text .logo-name {
      font-size: 0.95rem; font-weight: 800; color: var(--text-primary);
      line-height: 1.1; letter-spacing: -0.3px;
    }
    .logo-text .logo-sub {
      font-size: 0.68rem; color: var(--text-muted); font-weight: 400;
      text-transform: uppercase; letter-spacing: 0.8px;
    }

    /* Scrollable menu */
    .sidebar-scroll {
      flex: 1; overflow-y: auto; padding: 0.75rem 0;
    }
    .sidebar-scroll::-webkit-scrollbar { width: 4px; }
    .sidebar-scroll::-webkit-scrollbar-track { background: transparent; }
    .sidebar-scroll::-webkit-scrollbar-thumb { background: var(--bg-hover); border-radius: 4px; }

    .sidebar-section {
      padding: 1rem 1.2rem 0.3rem;
      font-size: 0.65rem; font-weight: 700; letter-spacing: 1.2px;
      color: var(--text-section); text-transform: uppercase;
      font-family: 'Plus Jakarta Sans', sans-serif;
    }

    .sidebar-menu { list-style: none; padding: 0 0.75rem; }
    .sidebar-menu li { margin-bottom: 2px; }
    .sidebar-menu li a {
      display: flex; align-items: center; gap: 0.75rem;
      padding: 0.65rem 0.9rem; border-radius: 10px;
      text-decoration: none; color: var(--text-muted);
      font-size: 0.88rem; font-weight: 500;
      transition: all 0.18s ease; position: relative;
      font-family: 'DM Sans', sans-serif;
    }
    .sidebar-menu li a:hover {
      background: var(--bg-hover); color: var(--text-primary);
    }
    .sidebar-menu li a.active {
      background: var(--accent-glow);
      color: var(--accent);
      font-weight: 600;
    }
    .sidebar-menu li a.active::before {
      content: '';
      position: absolute; left: 0; top: 20%; bottom: 20%;
      width: 3px; border-radius: 0 3px 3px 0;
      background: var(--accent);
    }
    .sidebar-menu li a .menu-icon {
      width: 32px; height: 32px; border-radius: 8px;
      display: flex; align-items: center; justify-content: center;
      font-size: 0.85rem; flex-shrink: 0;
      background: rgba(255,255,255,0.04);
      transition: all 0.18s;
    }
    .sidebar-menu li a:hover .menu-icon { background: rgba(255,255,255,0.08); }
    .sidebar-menu li a.active .menu-icon {
      background: rgba(59,130,246,0.15); color: var(--accent);
    }
    .menu-label { flex: 1; }

    /* Sidebar footer */
    .sidebar-footer {
      padding: 0.75rem;
      border-top: 1px solid var(--border);
      flex-shrink: 0;
    }
    .sidebar-footer-card {
      background: linear-gradient(135deg, rgba(59,130,246,0.12), rgba(6,182,212,0.08));
      border: 1px solid rgba(59,130,246,0.2);
      border-radius: 12px; padding: 0.85rem 1rem;
      display: flex; align-items: center; gap: 0.75rem;
    }
    .sidebar-footer-icon {
      width: 36px; height: 36px; border-radius: 8px;
      background: linear-gradient(135deg, var(--accent), var(--accent-2));
      display: flex; align-items: center; justify-content: center;
      font-size: 0.9rem; color: white; flex-shrink: 0;
    }
    .sidebar-footer-info .sf-name {
      font-size: 0.82rem; font-weight: 700; color: var(--text-primary);
      font-family: 'Plus Jakarta Sans', sans-serif;
    }
    .sidebar-footer-info .sf-role {
      font-size: 0.7rem; color: var(--accent); font-weight: 500;
    }
    .sf-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--green); display: inline-block; margin-right: 4px; }

    /* ══════════════ CONTENU ══════════════ */
    .main-content {
      margin-left: var(--sidebar-w);
      margin-top: var(--header-h);
      padding: 2rem 2.5rem;
      background: #f1f5f9;
      min-height: calc(100vh - var(--header-h) - 52px);
    }
    .no-sidebar .main-content {
      margin-left: 0;
    }

    /* ══════════════ FOOTER ══════════════ */
    .app-footer {
      margin-left: var(--sidebar-w);
      background: var(--bg-dark);
      border-top: 1px solid var(--border);
      color: var(--text-muted);
      padding: 0.85rem 2rem;
      font-size: 0.78rem;
      display: flex; justify-content: space-between;
      align-items: center; flex-wrap: wrap; gap: 0.5rem;
      font-family: 'DM Sans', sans-serif;
    }
    .footer-brand {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-weight: 700; color: var(--text-primary); font-size: 0.85rem;
      display: flex; align-items: center; gap: 0.4rem;
    }
    .footer-brand .dot { width: 6px; height: 6px; border-radius: 50%; background: var(--accent); display: inline-block; }
    .app-footer a { color: var(--accent); text-decoration: none; }
    .app-footer a:hover { text-decoration: underline; }
    .no-sidebar .app-footer { margin-left: 0; }

    /* ══════════════ TABLE COMMUN ══════════════ */
    .table-card { border-radius: 12px; overflow: hidden; box-shadow: 0 1px 4px rgba(0,0,0,0.06); }
    .table-card-header {
      background: linear-gradient(90deg, #1a73e8, #0ea5e9);
      color: white; padding: 0.85rem 1.4rem;
      display: flex; justify-content: space-between; align-items: center;
      font-weight: 600; font-family: 'Plus Jakarta Sans', sans-serif;
    }
    .table { background: white; }
    .table thead tr th {
      background: #f8fafc; font-weight: 600; font-size: 0.82rem;
      color: #64748b; padding: 0.85rem 1.2rem;
      border-bottom: 1px solid #e2e8f0; text-transform: uppercase; letter-spacing: 0.5px;
      font-family: 'Plus Jakarta Sans', sans-serif;
    }
    .table tbody tr td { padding: 0.85rem 1.2rem; vertical-align: middle; font-size: 0.9rem; border-bottom: 1px solid #f1f5f9; }
    .table tbody tr:hover { background: #f8faff; }
    .table tbody tr:last-child td { border-bottom: none; }

    /* ══════════════ BOUTONS ACTION ══════════════ */
    .btn-action {
      width: 32px; height: 32px; border-radius: 8px; border: 1.5px solid;
      background: transparent; display: inline-flex; align-items: center;
      justify-content: center; cursor: pointer; transition: all 0.18s; font-size: 0.78rem;
    }
    .btn-voir  { border-color: #3b82f6; color: #3b82f6; }
    .btn-edit  { border-color: #f59e0b; color: #f59e0b; }
    .btn-payer { border-color: #10b981; color: #10b981; }
    .btn-suppr { border-color: #ef4444; color: #ef4444; }
    .btn-voir:hover  { background: #3b82f6; color: white; transform: scale(1.08); }
    .btn-edit:hover  { background: #f59e0b; color: white; transform: scale(1.08); }
    .btn-payer:hover { background: #10b981; color: white; transform: scale(1.08); }
    .btn-suppr:hover { background: #ef4444; color: white; transform: scale(1.08); }

    /* ══════════════ CONTENU PAGES ══════════════ */
    .page-title {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 1.7rem; font-weight: 800; color: #0f172a;
      letter-spacing: -0.5px;
    }
    .page-subtitle { color: #64748b; font-size: 0.9rem; margin-top: 0.2rem; }
    .content-card {
      background: white; border-radius: 14px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04);
      overflow: hidden;
    }

    @media (max-width: 992px) {
      .sidebar { transform: translateX(-100%); }
      .sidebar.active { transform: translateX(0); }
      .main-content { margin-left: 0; }
      .app-footer { margin-left: 0; }
      .top-header { padding: 0 1rem; }
    }
  `;
  document.head.appendChild(style);

  // Remove static header/sidebar/footer when present
  document.querySelectorAll('header.top-header, aside.sidebar, footer.app-footer').forEach(el => el.remove());

  // ── Header ──
  const header = document.createElement('header');
  header.className = 'top-header';
  header.innerHTML = `
    <div class="header-left">
      <button class="menu-toggle" id="menuToggle"><i class="fas fa-bars"></i></button>
      <div class="header-title">Gestion des Notes — <span>TONIDOLA TECH</span></div>
    </div>
    <div class="header-right">
      <button class="header-icon-btn" title="Notifications">
        <i class="fas fa-bell"></i>
        <span class="notif-dot"></span>
      </button>
      <button class="header-icon-btn" title="Recherche">
        <i class="fas fa-search"></i>
      </button>
      <div class="header-user">
        <div class="user-avatar">${currentUser.avatar}</div>
        <div>
          <div class="user-name">${currentUser.name}</div>
          <div class="user-role">${currentUser.role}</div>
        </div>
        <i class="fas fa-chevron-down" style="color:#6b7280;font-size:0.7rem;margin-left:4px;"></i>
      </div>
    </div>
  `;

  // ── Sidebar ──
  const sidebar = document.createElement('aside');
  sidebar.className = 'sidebar';
  sidebar.id = 'sidebar';

  let menuHTML = '<div class="sidebar-scroll"><ul class="sidebar-menu">';
  menuItems.forEach(item => {
    if (item.section) {
      menuHTML += `</ul><div class="sidebar-section">${item.label}</div><ul class="sidebar-menu">`;
    } else {
      const isActive = pageCourante === item.href ? 'active' : '';
      menuHTML += `
        <li>
          <a href="${item.href}" class="${isActive}">
            <span class="menu-icon"><i class="fas ${item.icon}"></i></span>
            <span class="menu-label">${item.label}</span>
          </a>
        </li>`;
    }
  });
  menuHTML += '</ul></div>';

  sidebar.innerHTML = `
    <div class="sidebar-logo">
      <div class="logo-icon"><i class="fas fa-graduation-cap"></i></div>
      <div class="logo-text">
        <div class="logo-name">TONIDOLA TECH</div>
        <div class="logo-sub">Gestion scolaire</div>
      </div>
    </div>
    ${menuHTML}
    <div class="sidebar-footer">
      <div class="sidebar-footer-card">
        <div class="sidebar-footer-icon"><i class="fas fa-user-shield"></i></div>
        <div class="sidebar-footer-info">
          <div class="sf-name">Admin Système</div>
          <div class="sf-role"><span class="sf-dot"></span>En ligne</div>
        </div>
      </div>
    </div>
  `;

  // ── Footer ──
  const footer = document.createElement('footer');
  footer.className = 'app-footer';
  footer.innerHTML = `
    <div class="footer-brand"><span class="dot"></span> TONIDOLA TECH</div>
    <span>© ${new Date().getFullYear()} Système de Gestion des Notes — République de Guinée</span>
    <span>v1.0 &nbsp;|&nbsp; <a href="parametres.html">Paramètres</a></span>
  `;

  // ── Injection ──
  document.body.insertBefore(header, document.body.firstChild);
  if (hasSidebar) {
    document.body.insertBefore(sidebar, document.body.children[1]);
  }
  document.body.appendChild(footer);

  // ── Hamburger ──
  document.getElementById('menuToggle').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('active');
  });

  // ── Animation entrée sidebar items ──
  const items = document.querySelectorAll('.sidebar-menu li');
  items.forEach((item, i) => {
    item.style.opacity = '0';
    item.style.transform = 'translateX(-10px)';
    setTimeout(() => {
      item.style.transition = 'all 0.25s ease';
      item.style.opacity = '1';
      item.style.transform = 'translateX(0)';
    }, 80 + i * 40);
  });

})();