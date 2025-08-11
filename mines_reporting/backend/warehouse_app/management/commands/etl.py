from django.core.management.base import BaseCommand
from django.db import connections, transaction
from warehouse_app.models import DimTemps, DimProduit, DimSociete, DimDirection, DimLP
import datetime


def get_or_create_temps(date_obj):
    """Créer ou récupérer une dimension temps"""
    if not date_obj:
        return None

    date_key = date_obj
    jour = date_obj.day
    mois = date_obj.month
    trimestre = (mois - 1) // 3 + 1
    annee = date_obj.year

    obj, created = DimTemps.objects.get_or_create(
        date_key=date_key,
        defaults={'jour': jour, 'mois': mois, 'trimestre': trimestre, 'annee': annee}
    )
    return obj


class Command(BaseCommand):
    help = "🚀 Chargement ETL dans le Data Warehouse"

    def handle(self, *args, **kwargs):
        self.stdout.write("🚀 Début du chargement ETL...")

        try:
            # --- Extraction des données sources ---
            cdc_cursor = connections['cdc_db'].cursor()
            ov_cursor = connections['cdc_ov'].cursor()
            ip1_cursor = connections['ip1_db'].cursor()

            # ---------- DIMENSION PRODUIT ----------
            cdc_cursor.execute("SELECT DISTINCT nom_substance, unite FROM ancien_lp WHERE nom_substance IS NOT NULL")
            produits = cdc_cursor.fetchall()

            for nom_substance, unite in produits:
                DimProduit.objects.get_or_create(nom_substance=nom_substance, unite=unite)

            self.stdout.write(f"✅ Produits : {len(produits)} lignes insérées")

            # ---------- DIMENSION SOCIETE ----------
            cdc_cursor.execute("""
                SELECT DISTINCT nom_societe_expediteur, nif_societe_expediteur, adresse_societe_expediteur, contact_societe_expediteur, email_societe_expediteur
                FROM societe_expediteur
            """)
            expediteurs = cdc_cursor.fetchall()

            for nom, nif, adresse, contact, email in expediteurs:
                DimSociete.objects.get_or_create(
                    nom=nom, nif=nif, adresse=adresse, contact=contact, email=email, type_societe='expediteur'
                )

            cdc_cursor.execute("""
                SELECT DISTINCT nom_societe_importateur, NULL, adresse_societe_importateur, contact_societe_importateur, email_societe_importateur
                FROM societe_importateur
            """)
            importateurs = cdc_cursor.fetchall()

            for nom, nif, adresse, contact, email in importateurs:
                DimSociete.objects.get_or_create(
                    nom=nom, nif=nif, adresse=adresse, contact=contact, email=email, type_societe='importateur'
                )

            self.stdout.write(f"✅ Sociétés : {len(expediteurs) + len(importateurs)} lignes insérées")

            # ---------- DIMENSION DIRECTION ----------
            ov_cursor.execute("SELECT DISTINCT id_direction, nom_direction, sigle_direction, mission, lieu_emission FROM direction")
            directions = ov_cursor.fetchall()

            for id_dir, nom, sigle, mission, lieu in directions:
                DimDirection.objects.get_or_create(
                    id_direction=id_dir,
                    nom_direction=nom,
                    sigle=sigle,
                    mission=mission,
                    lieu_emission=lieu
                )

            self.stdout.write(f"✅ Directions : {len(directions)} lignes insérées")

            # ---------- DIMENSION TEMPS ----------
            cdc_cursor.execute("SELECT DISTINCT date_creation FROM ancien_lp WHERE date_creation IS NOT NULL")
            dates_lp = cdc_cursor.fetchall()

            ov_cursor.execute("SELECT DISTINCT date_emission FROM ordre_versement WHERE date_emission IS NOT NULL")
            dates_ov = ov_cursor.fetchall()

            dates_total = set([d[0] for d in dates_lp + dates_ov])

            for date_val in dates_total:
                get_or_create_temps(date_val)

            self.stdout.write(f"✅ Temps : {len(dates_total)} lignes insérées")

            # ---------- DIMENSION LP ----------
            cdc_cursor.execute("""
                SELECT id_ancien_lp, numero_lp, type_lp, titulaire_lp, date_creation, quantite, unite, nom_substance, categorie_lp
                FROM ancien_lp
            """)
            lps = cdc_cursor.fetchall()

            for row in lps:
                DimLP.objects.get_or_create(
                    id_lp=row[0],
                    numero_lp=row[1],
                    type_lp=row[2],
                    titulaire_lp=row[3],
                    date_creation=row[4],
                    quantite=row[5],
                    unite=row[6],
                    substance=row[7],
                    categorie_lp=row[8]
                )

            self.stdout.write(f"✅ LPs : {len(lps)} lignes insérées")

            self.stdout.write(self.style.SUCCESS("🎉 ETL terminé avec succès."))

        except Exception as e:
            self.stderr.write(self.style.ERROR(f"❌ Échec ETL : {e}"))
