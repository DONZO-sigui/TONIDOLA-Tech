from django.db.models import Q
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User
from django.views.decorators.csrf import csrf_exempt
from rest_framework.decorators import api_view, permission_classes, authentication_classes
from rest_framework.permissions import AllowAny
from rest_framework import status
from rest_framework.generics import ListAPIView, RetrieveAPIView
from rest_framework.response import Response



from .models import Domaine
from .serializers import DomaineListSerializer, DomaineDetailSerializer


from rest_framework.authentication import SessionAuthentication

class CsrfExemptSessionAuthentication(SessionAuthentication):
    def enforce_csrf(self, request):
        return  # Skip CSRF check for SPA integration


from rest_framework.generics import (
    ListCreateAPIView,
    RetrieveUpdateDestroyAPIView,
)

class DomaineListView(ListCreateAPIView):
    """GET /api/domaines/ — liste des domaines pour la page d'accueil.
       POST /api/domaines/ — crée un domaine (Staff/Admin)."""

    queryset = Domaine.objects.all()
    serializer_class = DomaineDetailSerializer
    permission_classes = [AllowAny]
    authentication_classes = [CsrfExemptSessionAuthentication]



class DomaineDetailView(RetrieveUpdateDestroyAPIView):
    """GET /api/domaines/<slug>/ — détails d'un domaine.
       PUT/PATCH /api/domaines/<slug>/ — modifie un domaine.
       DELETE /api/domaines/<slug>/ — supprime un domaine."""

    queryset = Domaine.objects.prefetch_related(
        "filieres__competences", "filieres__metiers", "filieres__etablissements"
    )
    serializer_class = DomaineDetailSerializer
    lookup_field = "slug"
    permission_classes = [AllowAny]
    authentication_classes = [CsrfExemptSessionAuthentication]


from .models import Filiere
from .serializers import FiliereSerializer

class FiliereListCreateView(ListCreateAPIView):
    """GET /api/filieres/ — liste les filières.
       POST /api/filieres/ — crée une filière."""
    queryset = Filiere.objects.all()
    serializer_class = FiliereSerializer
    permission_classes = [AllowAny]
    authentication_classes = [CsrfExemptSessionAuthentication]


class FiliereDetailCRUDView(RetrieveUpdateDestroyAPIView):
    """GET /api/filieres/<slug>/ — détails de filières.
       PUT/PATCH /api/filieres/<slug>/ — modifie.
       DELETE /api/filieres/<slug>/ — supprime."""
    queryset = Filiere.objects.all()
    serializer_class = FiliereSerializer
    lookup_field = "slug"
    permission_classes = [AllowAny]
    authentication_classes = [CsrfExemptSessionAuthentication]



@api_view(["GET"])
def recherche(request):
    """GET /api/recherche/?q=... — cherche dans les domaines, filières et métiers."""
    q = request.query_params.get("q", "").strip()
    if not q:
        domaines = Domaine.objects.all()
    else:
        domaines = Domaine.objects.filter(
            Q(nom__icontains=q)
            | Q(description__icontains=q)
            | Q(filieres__nom__icontains=q)
            | Q(filieres__description__icontains=q)
            | Q(filieres__metiers__nom__icontains=q)
        ).distinct()
    serializer = DomaineListSerializer(domaines, many=True)
    return Response(serializer.data)


@csrf_exempt
@api_view(["POST"])
@authentication_classes([CsrfExemptSessionAuthentication])
@permission_classes([AllowAny])
def register_user(request):
    username = request.data.get("username")
    password = request.data.get("password")
    
    if not username or not password:
        return Response({"error": "Nom d'utilisateur et mot de passe requis."}, status=status.HTTP_400_BAD_REQUEST)
        
    if User.objects.filter(username=username).exists():
        return Response({"error": "Ce nom d'utilisateur est déjà pris."}, status=status.HTTP_400_BAD_REQUEST)
        
    user = User.objects.create_user(username=username, password=password)
    login(request, user)
    return Response({"username": user.username, "is_staff": user.is_staff}, status=status.HTTP_201_CREATED)


@csrf_exempt
@api_view(["POST"])
@authentication_classes([CsrfExemptSessionAuthentication])
@permission_classes([AllowAny])
def login_user(request):
    username = request.data.get("username")
    password = request.data.get("password")
    
    if not username or not password:
        return Response({"error": "Nom d'utilisateur et mot de passe requis."}, status=status.HTTP_400_BAD_REQUEST)
        
    user = authenticate(request, username=username, password=password)
    if user is not None:
        login(request, user)
        return Response({"username": user.username, "is_staff": user.is_staff})
    else:
        return Response({"error": "Identifiants invalides."}, status=status.HTTP_400_BAD_REQUEST)


@csrf_exempt
@api_view(["POST"])
@authentication_classes([CsrfExemptSessionAuthentication])
def logout_user(request):
    logout(request)
    return Response({"success": True})


@api_view(["GET"])
@permission_classes([AllowAny])
def me(request):
    if request.user.is_authenticated:
        return Response({
            "username": request.user.username,
            "is_staff": request.user.is_staff
        })
    return Response({"username": None})



