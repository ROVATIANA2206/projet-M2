# This is an auto-generated Django model module.
# You'll have to do the following manually to clean this up:
#   * Rearrange models' order
#   * Make sure each model has one field with primary_key=True
#   * Make sure each ForeignKey and OneToOneField has `on_delete` set to the desired behavior
#   * Remove `managed = False` lines if you wish to allow Django to create, modify, and delete the table
# Feel free to rename the models, but don't rename db_table values or field names.
from django.db import models


class Direction(models.Model):
    nom_direction = models.CharField(max_length=255)
    type_direction = models.CharField(max_length=255)
    type_directeur = models.CharField(max_length=255)
    sigle_direction = models.CharField(max_length=255)
    lieu_emission = models.CharField(max_length=255)
    circonscription = models.CharField(max_length=255)
    mission = models.CharField(max_length=50)
    objectif = models.CharField(max_length=50)
    categorie = models.CharField(max_length=50)
    rattachement = models.CharField(max_length=50)
    compte = models.CharField(max_length=50)

    def __str__(self):
        return self.nom_direction

    class Meta:
        app_label = 'exports'
        db_table = 'direction'
        managed = False


class AncienLp(models.Model):
    id_lp = models.IntegerField(primary_key=True)  # La vraie PK unique

    type_lp = models.CharField(max_length=20)
    date_creation = models.DateField()
    numero_folio = models.CharField(max_length=20)
    numero_autorisation = models.CharField(max_length=100, blank=True, null=True)
    numero_lp = models.CharField(max_length=100)
    titulaire_lp = models.CharField(max_length=100)
    scan_lp = models.CharField(max_length=100, blank=True, null=True)
    nom_commercant = models.CharField(max_length=100, blank=True, null=True)
    numero_permis = models.CharField(max_length=100, blank=True, null=True)
    type_permis = models.CharField(max_length=20, blank=True, null=True)
    nom_substance = models.CharField(max_length=50, blank=True, null=True)
    nom_exportateur = models.CharField(max_length=100, blank=True, null=True)
    nom_transformateur = models.CharField(max_length=100, blank=True, null=True)
    validation_lp = models.CharField(max_length=10, blank=True, null=True)
    user_validation_lp = models.CharField(max_length=100, blank=True, null=True)
    unite = models.CharField(max_length=20, blank=True, null=True)
    quantite = models.FloatField(blank=True, null=True)
    expiration = models.CharField(max_length=10, blank=True, null=True)
    date_insertion = models.DateField()
    date_octroi = models.DateField(blank=True, null=True)
    id_commune = models.IntegerField(blank=True, null=True)
    id_direction = models.ForeignKey('Direction', on_delete=models.SET_NULL, null=True, blank=True, db_column='id_direction')
    generate_ov = models.CharField(max_length=10, blank=True, null=True)
    numero_facture = models.CharField(max_length=50, blank=True, null=True)
    scan_facture = models.CharField(max_length=200, blank=True, null=True)
    lp_affilie = models.CharField(max_length=100, blank=True, null=True)
    lien_lp = models.CharField(max_length=100, blank=True, null=True)
    id_societe = models.IntegerField(blank=True, null=True)  # À lier avec modèle Societe
    categorie_lp = models.CharField(max_length=10, blank=True, null=True)
    # **Supprimer cette ligne (doublon avec clé primaire)** :
    # id_lp = models.IntegerField(blank=True, null=True)  # <-- à enlever ici !
    unite_lp1 = models.CharField(max_length=10, blank=True, null=True)
    compteur_lpii = models.IntegerField(blank=True, null=True)
    id_vendeur = models.IntegerField(blank=True, null=True)
    type_trans = models.CharField(max_length=20, blank=True, null=True)
    type_exportation = models.CharField(max_length=20, blank=True, null=True)
    direction_origine = models.IntegerField(blank=True, null=True)
    texte = models.CharField(max_length=100, blank=True, null=True)
    type_substance = models.CharField(max_length=50, blank=True, null=True)

    def __str__(self):
        return f"{self.numero_lp} ({self.nom_exportateur})"

    class Meta:
        app_label = 'exports'
        db_table = 'ancien_lp'
        managed = False  # si tu veux que Django gère cette table, mets True



class Agent(models.Model):
    nom_agent = models.CharField(max_length=255, blank=True, null=True)
    prenom_agent = models.CharField(max_length=255, blank=True, null=True)
    fonction_agent = models.CharField(max_length=255, blank=True, null=True)
    grade_agent = models.CharField(max_length=50, blank=True, null=True)
    contact_agent = models.CharField(max_length=255, blank=True, null=True)
    id_direction = models.ForeignKey('Direction', on_delete=models.SET_NULL, null=True, blank=True, db_column='id_direction')
    matricule = models.CharField(max_length=10, blank=True, null=True)

    def __str__(self):
        return f"{self.prenom_agent} {self.nom_agent}"

    class Meta:
        app_label = 'exports'
        db_table = 'agent'
        managed = False



class AgentControle(models.Model):
    matricule = models.CharField(max_length=10)
    nom_agent = models.CharField(max_length=50)
    prenom_agent = models.CharField(max_length=50, blank=True, null=True)

    def __str__(self):
        return f"{self.nom_agent} {self.prenom_agent or ''}"

    class Meta:
        app_label = 'exports'
        db_table = 'agent_controle'
        managed = False



class AgentParticulier(models.Model):
    nom = models.CharField(max_length=100)
    adresse = models.CharField(max_length=200)
    id_direction = models.ForeignKey('Direction', on_delete=models.SET_NULL, null=True, db_column='id_direction')
    num_cin = models.CharField(max_length=20)
    date_cin = models.DateField()

    def __str__(self):
        return self.nom

    class Meta:
        app_label = 'exports'
        db_table = 'agent_particulier'
        managed = False

