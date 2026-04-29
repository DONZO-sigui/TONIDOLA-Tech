// src/scripts/login.js

document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('loginForm');
    const messageErreur = document.getElementById('messageErreur');

    form.addEventListener('submit', function(e) {
        e.preventDefault();

        if (!form.checkValidity()) {
            form.classList.add('was-validated');
            return;
        }

        const identifiant = document.getElementById('identifiant').value.trim();
        const password = document.getElementById('password').value;
        const role = document.querySelector('.role-btn.active').dataset.role;

        const credentials = {
            admin: { identifiant: 'admin', password: 'admin123' },
            prof: { identifiant: 'prof', password: 'prof123' },
            eleve: { identifiant: 'eleve', password: 'eleve123' }
        };

        if (
            credentials[role] &&
            identifiant.toLowerCase() === credentials[role].identifiant &&
            password === credentials[role].password
        ) {
            if (role === 'admin') window.location.href = 'admin/dashboard.html';
            else if (role === 'prof') window.location.href = 'prof/dashboard.html';
            else if (role === 'eleve') window.location.href = 'eleve/dashboard.html';
        } else {
            messageErreur.style.display = 'block';
            setTimeout(() => messageErreur.style.display = 'none', 5000);
        }
    });
});