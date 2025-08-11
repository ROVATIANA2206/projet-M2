# This is an auto-generated Django model module.
# You'll have to do the following manually to clean this up:
#   * Rearrange models' order
#   * Make sure each model has one field with primary_key=True
#   * Make sure each ForeignKey and OneToOneField has `on_delete` set to the desired behavior
#   * Remove `managed = False` lines if you wish to allow Django to create, modify, and delete the table
# Feel free to rename the models, but don't rename db_table values or field names.
from django.db import models


class OrdreVersement(models.Model):
    id_ov = models.AutoField(primary_key=True)
    num_ov = models.CharField(max_length=100)
    date_insertion = models.DateField()
    date_modification = models.DateField()
    id_direction = models.IntegerField(blank=True, null=True)
    id_redevable = models.IntegerField(blank=True, null=True)
    lieu_emission = models.CharField(max_length=50)
    date_emission = models.DateField()
    lien_ov = models.CharField(max_length=100, blank=True, null=True)
    pj_ov = models.CharField(max_length=100, blank=True, null=True)
    validation_ov = models.CharField(max_length=10, blank=True, null=True)
    user_validation = models.CharField(max_length=100, blank=True, null=True)
    type_lp = models.CharField(max_length=10, blank=True, null=True)
    par_facture = models.CharField(max_length=10, blank=True, null=True)
    id_lp = models.IntegerField(blank=True, null=True)
    num_note = models.CharField(max_length=100, blank=True, null=True)
    scan_note = models.CharField(max_length=200, blank=True, null=True)
    compteur_ov = models.IntegerField(blank=True, null=True)
    commerciale = models.CharField(max_length=10, blank=True, null=True)
    categorie_societe = models.CharField(max_length=20, blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'ordre_versement'
        managed = False



class Direction(models.Model):
    id_direction = models.AutoField(primary_key=True)
    nom_direction = models.CharField(max_length=255, blank=True, null=True)
    type_direction = models.CharField(max_length=255, blank=True, null=True)
    type_directeur = models.CharField(max_length=255, blank=True, null=True)
    sigle_direction = models.CharField(max_length=255, blank=True, null=True)
    lieu_emission = models.CharField(max_length=255, blank=True, null=True)
    circonscription = models.CharField(max_length=255, blank=True, null=True)
    mission = models.CharField(max_length=50, blank=True, null=True)
    objectif = models.CharField(max_length=50, blank=True, null=True)
    categorie = models.CharField(max_length=50, blank=True, null=True)
    rattachement = models.CharField(max_length=50, blank=True, null=True)
    compte = models.CharField(max_length=50, blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'direction'
        managed = False

