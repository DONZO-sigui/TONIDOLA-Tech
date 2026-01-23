from django.urls import path
from . import views
from django.contrib.auth import views as auth_views

urlpatterns = [
    path('', views.home, name='home'),
    path('cart/', views.cart, name='cart'),
    path('add_to_cart/', views.add_to_cart, name='add_to_cart'),
    path('clear_cart/', views.clear_cart, name='clear_cart'),
    
    # Authentification
    path('login/', auth_views.LoginView.as_view(
        template_name='orders/login.html',  # Chemin exact du template
        redirect_authenticated_user=True,
        next_page='home'  # Redirige vers accueil après connexion
    ), name='login'),
    path('logout/', auth_views.LogoutView.as_view(next_page='home'), name='logout'),
    path('register/', views.register, name='register'),
]