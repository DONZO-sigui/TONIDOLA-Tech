// script.js - Pour l'instant très simple (simule connexion et interactions)

document.addEventListener('DOMContentLoaded', function () {

    // Simulation connexion (sur la page login)
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            alert('Connexion simulée ! Vous allez être redirigé vers votre dashboard.');
            
            // Ici plus tard : vérifier le rôle et rediriger
            // Exemple fictif :
            const role = 'eleve'; // à remplacer par vraie logique
            if (role === 'admin') {
                window.location.href = 'admin/dashboard.html';
            } else if (role === 'professeur') {
                window.location.href = 'prof/dashboard.html';
            } else {
                window.location.href = 'eleve/dashboard.html';
            }
        });
    }

    // Message de bienvenue personnalisé (optionnel)
    const welcomeMessage = document.querySelector('h1');
    if (welcomeMessage) {
        const prenom = 'Aïssatou'; // à remplacer plus tard
        welcomeMessage.textContent = `Bonjour, ${prenom}`;
    }

    console.log('Frontend chargé avec succès !');
});