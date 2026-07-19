from rest_framework import serializers

from .models import Domaine, Filiere, Competence, Metier, Etablissement


class CompetenceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Competence
        fields = ["id", "texte"]


class MetierSerializer(serializers.ModelSerializer):
    class Meta:
        model = Metier
        fields = ["id", "nom", "salaire"]


class EtablissementSerializer(serializers.ModelSerializer):
    class Meta:
        model = Etablissement
        fields = ["id", "nom", "ville", "type", "icone"]


class FiliereSerializer(serializers.ModelSerializer):
    competences = CompetenceSerializer(many=True, required=False)
    metiers = MetierSerializer(many=True, required=False)
    etablissements = EtablissementSerializer(many=True, required=False)

    class Meta:
        model = Filiere
        fields = [
            "id", "slug", "nom", "accroche", "description", "domaine",
            "competences", "metiers", "etablissements",
        ]

    def create(self, validated_data):
        competences_data = validated_data.pop("competences", [])
        metiers_data = validated_data.pop("metiers", [])
        etablissements_data = validated_data.pop("etablissements", [])

        filiere = Filiere.objects.create(**validated_data)

        for index, item in enumerate(competences_data):
            Competence.objects.create(filiere=filiere, ordre=index, **item)
        for index, item in enumerate(metiers_data):
            Metier.objects.create(filiere=filiere, ordre=index, **item)
        for index, item in enumerate(etablissements_data):
            Etablissement.objects.create(filiere=filiere, ordre=index, **item)

        return filiere

    def update(self, instance, validated_data):
        competences_data = validated_data.pop("competences", None)
        metiers_data = validated_data.pop("metiers", None)
        etablissements_data = validated_data.pop("etablissements", None)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        if competences_data is not None:
            instance.competences.all().delete()
            for index, item in enumerate(competences_data):
                Competence.objects.create(filiere=instance, ordre=index, **item)

        if metiers_data is not None:
            instance.metiers.all().delete()
            for index, item in enumerate(metiers_data):
                Metier.objects.create(filiere=instance, ordre=index, **item)

        if etablissements_data is not None:
            instance.etablissements.all().delete()
            for index, item in enumerate(etablissements_data):
                Etablissement.objects.create(filiere=instance, ordre=index, **item)

        return instance



class FiliereResumeSerializer(serializers.ModelSerializer):
    """Version allégée, utilisée dans la liste imbriquée d'un domaine."""

    class Meta:
        model = Filiere
        fields = ["id", "slug", "nom", "accroche"]


class DomaineListSerializer(serializers.ModelSerializer):
    """Pour la page d'accueil : le domaine + le nombre de filières."""

    nb_filieres = serializers.IntegerField(source="filieres.count", read_only=True)

    class Meta:
        model = Domaine
        fields = ["id", "slug", "nom", "icone", "description", "couleur_accent", "nb_filieres"]


class DomaineDetailSerializer(serializers.ModelSerializer):
    """Pour l'écran filières : le domaine + toutes ses filières complètes."""

    filieres = FiliereSerializer(many=True, read_only=True)

    class Meta:
        model = Domaine
        fields = ["id", "slug", "nom", "icone", "description", "couleur_accent", "filieres"]
