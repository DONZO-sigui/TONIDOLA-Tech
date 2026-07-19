from django.urls import path

from .views import (
    DomaineListView,
    DomaineDetailView,
    recherche,
    register_user,
    login_user,
    logout_user,
    me,
    FiliereListCreateView,
    FiliereDetailCRUDView,
)

urlpatterns = [
    path("domaines/", DomaineListView.as_view(), name="domaine-list"),
    path("domaines/<slug:slug>/", DomaineDetailView.as_view(), name="domaine-detail"),
    path("filieres/", FiliereListCreateView.as_view(), name="filiere-list"),
    path("filieres/<slug:slug>/", FiliereDetailCRUDView.as_view(), name="filiere-detail"),
    path("recherche/", recherche, name="recherche"),

    path("auth/register/", register_user, name="auth-register"),
    path("auth/login/", login_user, name="auth-login"),
    path("auth/logout/", logout_user, name="auth-logout"),
    path("auth/me/", me, name="auth-me"),
]

