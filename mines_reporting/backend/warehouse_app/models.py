from django.db import models

# --------------------
# Dimensions
# --------------------

class DimTemps(models.Model):
    id_temps = models.AutoField(primary_key=True)
    date_key = models.DateField(unique=True)
    jour = models.IntegerField()
    mois = models.IntegerField()
    trimestre = models.IntegerField()
    annee = models.IntegerField()

    class Meta:
        managed = False
        db_table = 'dim_temps'
        app_label = 'warehouse_app'


class DimSociete(models.Model):
    id_societe = models.AutoField(primary_key=True)
    nom = models.CharField(max_length=255)
    nif = models.CharField(max_length=100, null=True, blank=True)
    adresse = models.CharField(max_length=255, null=True, blank=True)
    contact = models.CharField(max_length=100, null=True, blank=True)
    email = models.CharField(max_length=100, null=True, blank=True)
    type_societe = models.CharField(max_length=50, null=True, blank=True)  # importateur/expediteur
    pays_destination = models.CharField(max_length=100, null=True, blank=True)

    class Meta:
        managed = False
        db_table = 'dim_societe'
        app_label = 'warehouse_app'


class DimProduit(models.Model):
    id_produit = models.AutoField(primary_key=True)
    nom_substance = models.CharField(max_length=255)
    unite = models.CharField(max_length=10, null=True, blank=True)
    categorie = models.CharField(max_length=100, null=True, blank=True)

    class Meta:
        managed = False
        db_table = 'dim_produit'
        app_label = 'warehouse_app'


class DimDirection(models.Model):
    id_direction = models.AutoField(primary_key=True)
    nom_direction = models.CharField(max_length=255)
    sigle = models.CharField(max_length=100, null=True, blank=True)
    mission = models.CharField(max_length=255, null=True, blank=True)
    lieu_emission = models.CharField(max_length=255, null=True, blank=True)
    circonscription = models.CharField(max_length=255, null=True, blank=True)

    class Meta:
        managed = False
        db_table = 'dim_direction'
        app_label = 'warehouse_app'


class DimLP(models.Model):
    id_lp = models.AutoField(primary_key=True)
    numero_lp = models.CharField(max_length=100)
    type_lp = models.CharField(max_length=20)
    titulaire_lp = models.CharField(max_length=100)
    date_creation = models.DateField(null=True, blank=True)
    quantite = models.FloatField(null=True, blank=True)
    unite = models.CharField(max_length=20, null=True, blank=True)
    substance = models.CharField(max_length=100, null=True, blank=True)
    categorie_lp = models.CharField(max_length=50, null=True, blank=True)

    class Meta:
        managed = False
        db_table = 'dim_lp'
        app_label = 'warehouse_app'


class DimPermis(models.Model):
    id_permis = models.AutoField(primary_key=True)
    type_permis = models.CharField(max_length=10, null=True, blank=True)  # e, r, pre
    titre = models.CharField(max_length=255)
    classification = models.CharField(max_length=255, null=True, blank=True)
    date_octroi = models.DateField(null=True, blank=True)
    date_fin = models.DateField(null=True, blank=True)
    en_cours = models.CharField(max_length=10, null=True, blank=True)

    class Meta:
        managed = False
        db_table = 'dim_permis'
        app_label = 'warehouse_app'


class DimLieu(models.Model):
    id_lieu = models.AutoField(primary_key=True)
    commune = models.CharField(max_length=100, null=True, blank=True)
    region = models.CharField(max_length=100, null=True, blank=True)
    province = models.CharField(max_length=100, null=True, blank=True)
    pays = models.CharField(max_length=100, null=True, blank=True)

    class Meta:
        managed = False
        db_table = 'dim_lieu'
        app_label = 'warehouse_app'


# --------------------
# Faits
# --------------------

class FactExportation(models.Model):
    id_fact = models.AutoField(primary_key=True)
    temps = models.ForeignKey(DimTemps, on_delete=models.DO_NOTHING, db_column='id_temps')
    produit = models.ForeignKey(DimProduit, on_delete=models.DO_NOTHING, db_column='id_produit')
    lp = models.ForeignKey(DimLP, on_delete=models.DO_NOTHING, db_column='id_lp')
    societe = models.ForeignKey(DimSociete, on_delete=models.DO_NOTHING, db_column='id_societe')
    direction = models.ForeignKey(DimDirection, on_delete=models.DO_NOTHING, db_column='id_direction')
    quantite = models.FloatField()
    valeur = models.FloatField()
    devise = models.CharField(max_length=10)

    class Meta:
        managed = False
        db_table = 'fact_exportation'
        app_label = 'warehouse_app'


class FactOrdreVersement(models.Model):
    id_fact = models.AutoField(primary_key=True)
    temps = models.ForeignKey(DimTemps, on_delete=models.DO_NOTHING, db_column='id_temps')
    direction = models.ForeignKey(DimDirection, on_delete=models.DO_NOTHING, db_column='id_direction')
    lp = models.ForeignKey(DimLP, on_delete=models.DO_NOTHING, db_column='id_lp')
    montant = models.FloatField()
    type_lp = models.CharField(max_length=10)
    categorie_societe = models.CharField(max_length=20, null=True, blank=True)

    class Meta:
        managed = False
        db_table = 'fact_ordre_versement'
        app_label = 'warehouse_app'


class FactRevenu(models.Model):
    id_fact = models.AutoField(primary_key=True)
    temps = models.ForeignKey(DimTemps, on_delete=models.DO_NOTHING, db_column='id_temps')
    permis = models.ForeignKey(DimPermis, on_delete=models.DO_NOTHING, db_column='id_permis')
    lieu = models.ForeignKey(DimLieu, on_delete=models.DO_NOTHING, db_column='id_lieu')
    produit = models.ForeignKey(DimProduit, on_delete=models.DO_NOTHING, db_column='id_produit')
    assiette = models.FloatField(null=True, blank=True)
    ristourne = models.DecimalField(max_digits=15, decimal_places=2, null=True, blank=True)
    redevance = models.DecimalField(max_digits=15, decimal_places=2, null=True, blank=True)
    quantite = models.FloatField()

    class Meta:
        managed = False
        db_table = 'fact_revenu'
        app_label = 'warehouse_app'
