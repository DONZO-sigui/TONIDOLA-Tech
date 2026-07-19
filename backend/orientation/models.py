from django.db import models


class Domaine(models.Model):
    """Un grand domaine d'orientation (ex : Mines & Géologie, Santé, Langues...)."""

    slug = models.SlugField(unique=True, help_text="Identifiant court utilisé dans l'URL, ex : mines")
    nom = models.CharField(max_length=120)
    icone = models.CharField(max_length=10, help_text="Emoji, ex : ⛏️")
    description = models.TextField()
    couleur_accent = models.CharField(
        max_length=7, default="#1A6B3A", help_text="Couleur hexadécimale, ex : #1A6B3A"
    )
    ordre = models.PositiveIntegerField(default=0, help_text="Ordre d'affichage sur la page d'accueil")

    class Meta:
        ordering = ["ordre", "nom"]
        verbose_name = "Domaine"
        verbose_name_plural = "Domaines"

    def __str__(self):
        return self.nom


class Filiere(models.Model):
    """Une filière rattachée à un domaine (ex : Génie Minier)."""

    domaine = models.ForeignKey(Domaine, on_delete=models.CASCADE, related_name="filieres")
    slug = models.SlugField(help_text="Identifiant court, unique dans son domaine")
    nom = models.CharField(max_length=150)
    accroche = models.CharField(max_length=200, blank=True, help_text="Phrase d'accroche courte")
    description = models.TextField()
    ordre = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["ordre", "nom"]
        unique_together = ("domaine", "slug")
        verbose_name = "Filière"
        verbose_name_plural = "Filières"

    def __str__(self):
        return f"{self.nom} ({self.domaine.nom})"


class Competence(models.Model):
    """Une compétence développée dans une filière."""

    filiere = models.ForeignKey(Filiere, on_delete=models.CASCADE, related_name="competences")
    texte = models.CharField(max_length=150)
    ordre = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["ordre", "id"]
        verbose_name = "Compétence"
        verbose_name_plural = "Compétences"

    def __str__(self):
        return self.texte


class Metier(models.Model):
    """Un débouché métier pour une filière, avec une fourchette de salaire."""

    filiere = models.ForeignKey(Filiere, on_delete=models.CASCADE, related_name="metiers")
    nom = models.CharField(max_length=150)
    salaire = models.CharField(
        max_length=100, help_text="Ex : 6 000 000 – 25 000 000 GNF/mois"
    )
    ordre = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["ordre", "id"]
        verbose_name = "Métier"
        verbose_name_plural = "Métiers"

    def __str__(self):
        return self.nom


class Etablissement(models.Model):
    """Un établissement (université, institut) proposant une filière."""

    class TypeEtablissement(models.TextChoices):
        PUBLIC = "Public", "Public"
        PRIVE = "Privé", "Privé"

    filiere = models.ForeignKey(Filiere, on_delete=models.CASCADE, related_name="etablissements")
    nom = models.CharField(max_length=200)
    ville = models.CharField(max_length=100)
    type = models.CharField(max_length=10, choices=TypeEtablissement.choices, default=TypeEtablissement.PUBLIC)
    icone = models.CharField(max_length=10, default="🎓", help_text="Emoji")
    ordre = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["ordre", "id"]
        verbose_name = "Établissement"
        verbose_name_plural = "Établissements"

    def __str__(self):
        return f"{self.nom} ({self.ville})"
