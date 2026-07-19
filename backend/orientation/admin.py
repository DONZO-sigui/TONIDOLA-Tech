from django.contrib import admin

from .models import Domaine, Filiere, Competence, Metier, Etablissement


class FiliereInline(admin.TabularInline):
    model = Filiere
    extra = 1


class CompetenceInline(admin.TabularInline):
    model = Competence
    extra = 1


class MetierInline(admin.TabularInline):
    model = Metier
    extra = 1


class EtablissementInline(admin.TabularInline):
    model = Etablissement
    extra = 1


@admin.register(Domaine)
class DomaineAdmin(admin.ModelAdmin):
    list_display = ("nom", "icone", "slug", "ordre")
    prepopulated_fields = {"slug": ("nom",)}
    inlines = [FiliereInline]
    ordering = ("ordre", "nom")


@admin.register(Filiere)
class FiliereAdmin(admin.ModelAdmin):
    list_display = ("nom", "domaine", "accroche", "ordre")
    list_filter = ("domaine",)
    prepopulated_fields = {"slug": ("nom",)}
    inlines = [CompetenceInline, MetierInline, EtablissementInline]
    ordering = ("domaine", "ordre", "nom")

