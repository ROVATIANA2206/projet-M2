from django.core.management.base import BaseCommand
from django.db import connections
from warehouse_app.models import (
    DimTemps, DimProduit, DimLP, DimSociete, DimDirection,
    DimPermis, DimLieu,
    FactExportation, FactOrdreVersement, FactRevenu
)
from datetime import date


def get_or_create_temps(date_val):
    if not date_val:
        return None
    jour = date_val.day
    mois = date_val.month
    trimestre = (mois - 1) // 3 + 1
    annee = date_val.year
    obj, _ = DimTemps.objects.get_or_create(
        date_key=date_val,
        defaults={'jour': jour, 'mois': mois, 'trimestre': trimestre, 'annee': annee}
    )
    return obj


class Command(BaseCommand):
    help = "🚀 ETL Faits corrigé avec protections et debug"

    def handle(self, *args, **options):
        self.stdout.write("🚀 Début du chargement des Faits (version sécurisée)...")

        try:
            cdc_cursor = connections['cdc_db'].cursor()
            ov_cursor = connections['cdc_ov'].cursor()

            inserted_export = 0
            inserted_ov = 0
            inserted_revenu = 0

            # ---------------------
            # 1️⃣ FactExportation
            # ---------------------
            cdc_cursor.execute("""
                SELECT date_creation, nom_substance, id_lp, id_societe, id_direction, quantite, 1000.0 AS valeur, 'USD' AS devise
                FROM ancien_lp
                WHERE date_creation IS NOT NULL AND nom_substance IS NOT NULL
            """)
            rows = cdc_cursor.fetchall()

            for row in rows:
                date_creation, nom_substance, id_lp, id_societe, id_direction, quantite, valeur, devise = row

                temps = get_or_create_temps(date_creation)

                produit = DimProduit.objects.filter(nom_substance=nom_substance).first()
                if not produit:
                    produit = DimProduit.objects.create(nom_substance=nom_substance)

                lp = DimLP.objects.filter(id_lp=id_lp).first()
                if not lp:
                    lp = DimLP.objects.create(id_lp=id_lp, numero_lp=f"LP-{id_lp}", type_lp='N/A', titulaire_lp='Inconnu')

                societe = DimSociete.objects.filter(id_societe=id_societe).first()
                if not societe:
                    societe = DimSociete.objects.create(id_societe=id_societe, nom=f"Soc-{id_societe}")

                direction = DimDirection.objects.filter(id_direction=id_direction).first()
                if not direction:
                    direction = DimDirection.objects.create(id_direction=id_direction, nom_direction=f"Dir-{id_direction}")

                if None in [temps, produit, lp, societe, direction]:
                    self.stdout.write(self.style.WARNING(f"[IGNORÉ] FactExportation ligne incomplète"))
                    continue

                FactExportation.objects.create(
                    temps=temps,
                    produit=produit,
                    lp=lp,
                    societe=societe,
                    direction=direction,
                    quantite=quantite or 0,
                    valeur=valeur or 0,
                    devise=devise
                )
                inserted_export += 1

            self.stdout.write(f"✅ Exportations insérées : {inserted_export}")

            # ---------------------
            # 2️⃣ FactOrdreVersement
            # ---------------------
            ov_cursor.execute("""
                SELECT date_emission, id_direction, id_lp, categorie_societe
                FROM ordre_versement
                WHERE date_emission IS NOT NULL
            """)
            rows = ov_cursor.fetchall()

            for row in rows:
                date_emission, id_direction, id_lp, categorie_societe = row

                temps = get_or_create_temps(date_emission)

                direction = DimDirection.objects.filter(id_direction=id_direction).first()
                if not direction:
                    direction = DimDirection.objects.create(id_direction=id_direction, nom_direction=f"Dir-{id_direction}")

                lp = DimLP.objects.filter(id_lp=id_lp).first()
                if not lp:
                    lp = DimLP.objects.create(id_lp=id_lp, numero_lp=f"LP-{id_lp}", type_lp='N/A', titulaire_lp='Inconnu')

                if None in [temps, direction, lp]:
                    self.stdout.write(self.style.WARNING(f"[IGNORÉ] FactOV ligne incomplète"))
                    continue

                FactOrdreVersement.objects.create(
                    temps=temps,
                    direction=direction,
                    lp=lp,
                    montant=1000,
                    type_lp=lp.type_lp,
                    categorie_societe=categorie_societe
                )
                inserted_ov += 1

            self.stdout.write(f"✅ Ordres de Versement insérés : {inserted_ov}")

            # ---------------------
            # 3️⃣ FactRevenu
            # ---------------------
            ov_cursor.execute("""
                SELECT date_insert, quantite, assiette, ristourne, redevance, nom_substance, nom_region, nom_commune
                FROM revenu
                WHERE date_insert IS NOT NULL
            """)
            rows = ov_cursor.fetchall()

            for row in rows:
                date_insert, quantite, assiette, ristourne, redevance, nom_substance, nom_region, nom_commune = row

                temps = get_or_create_temps(date_insert)

                produit = DimProduit.objects.filter(nom_substance=nom_substance).first()
                if not produit:
                    produit = DimProduit.objects.create(nom_substance=nom_substance)

                lieu = DimLieu.objects.filter(region=nom_region, commune=nom_commune).first()
                if not lieu:
                    lieu = DimLieu.objects.create(region=nom_region, commune=nom_commune)

                permis = DimPermis.objects.first()
                if not permis:
                    self.stdout.write(self.style.WARNING(f"[IGNORÉ] Aucun DimPermis trouvé pour FactRevenu"))
                    continue

                if None in [temps, produit, lieu, permis]:
                    self.stdout.write(self.style.WARNING(f"[IGNORÉ] FactRevenu ligne incomplète"))
                    continue

                FactRevenu.objects.create(
                    temps=temps,
                    produit=produit,
                    lieu=lieu,
                    permis=permis,
                    quantite=quantite or 0,
                    assiette=assiette or 0,
                    ristourne=ristourne or 0,
                    redevance=redevance or 0
                )
                inserted_revenu += 1

            self.stdout.write(f"✅ Revenus insérés : {inserted_revenu}")
            self.stdout.write(self.style.SUCCESS("🎉 ETL des Faits terminé avec succès."))

        except Exception as e:
            self.stderr.write(self.style.ERROR(f"❌ Erreur ETL Faits sécurisée : {e}"))
