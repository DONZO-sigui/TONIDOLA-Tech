// Fichier pour gérer la logique de la barre latérale

document.addEventListener('DOMContentLoaded', function() {
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebar = document.getElementById('sidebar');

    // Fonction pour afficher ou masquer la barre latérale
    sidebarToggle.addEventListener('click', function() {
        sidebar.classList.toggle('active');
    });

    // Fonction pour gérer la navigation
    const links = sidebar.querySelectorAll('a');
    links.forEach(link => {
        link.addEventListener('click', function() {
            // Ajoute une classe active au lien cliqué
            links.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
        });
    });
});