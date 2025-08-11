from django.core.management.base import BaseCommand
from django.db import connections, transaction
from django.db.models import Max
from warehouse_app.models import (
    DimTemps, DimProduit, DimLP, DimSociete, DimDirection,
    DimPermis, DimLieu,
    FactExportation, FactOrdreVersement, FactRevenu
)
from datetime import date


def get_or_create_temps(date_val):
    if not date_val:
        return None
    jour, mois, annee = date_val.day, date_val.month, date_val.year
    trimestre = (mois - 1) // 3 + 1
    obj, _ = DimTemps.objects.get_or_create(
        date_key=date_val,
        defaults={'jour': jour, 'mois': mois, 'trimestre': trimestre, 'annee': annee}
    )
    return obj


def fetch_or_create_unique(model, **kwargs):
    obj = model.objects.filter(**kwargs).first()
    if obj is None:
        obj = model.objects.create(**kwargs)
    return obj


class Command(BaseCommand):
    help = "ETL complet incrémental (usage: --full pour full load)"

    def add_arguments(self, parser):
        parser.add_argument(
            '--full',
            action='store_true',
            help='Charger toutes les données, pas seulement les nouvelles'
        )

    def handle(self, *args, **options):
        full_load = options['full']
        mode = "FULL load" if full_load else "incrémental"
        self.stdout.write(f"🚀 Démarrage ETL ({mode})...")

        # --------------------
        # DIMENSIONS
        # --------------------
        with transaction.atomic():
            # DimPermis
            ip1 = connections['ip1_db'].cursor()
            ip1.execute("""
                SELECT id_permis_e, titre_permis_e, classification_permis_e,
                       date_octroi_permis_e, fin_validite_permis_e, en_cours_permis_e
                FROM permis_e
            """)
            for src_id, titre, cls, dt_o, dt_f, ec in ip1.fetchall():
                DimPermis.objects.update_or_create(
                    id_permis=1_000_000 + src_id,
                    defaults={
                        'type_permis': 'e',
                        'titre': titre or 'N/A',
                        'classification': cls,
                        'date_octroi': dt_o,
                        'date_fin': dt_f,
                        'en_cours': ec
                    }
                )
            ip1.execute("""
                SELECT id_pr, titre_pr, classification_pr,
                       date_octroi_pr, fin_validite_pr, en_cours_pr
                FROM pr
            """)
            for src_id, titre, cls, dt_o, dt_f, ec in ip1.fetchall():
                DimPermis.objects.update_or_create(
                    id_permis=2_000_000 + src_id,
                    defaults={
                        'type_permis': 'pr',
                        'titre': titre or 'N/A',
                        'classification': cls,
                        'date_octroi': dt_o,
                        'date_fin': dt_f,
                        'en_cours': ec
                    }
                )
            ip1.execute("""
                SELECT id_pre, titre_pre, classification_pre,
                       date_octroi_pre, fin_validite_pre
                FROM pre
            """)
            for src_id, titre, cls, dt_o, dt_f in ip1.fetchall():
                DimPermis.objects.update_or_create(
                    id_permis=3_000_000 + src_id,
                    defaults={
                        'type_permis': 'pre',
                        'titre': titre or 'N/A',
                        'classification': cls,
                        'date_octroi': dt_o,
                        'date_fin': dt_f,
                        'en_cours': None
                    }
                )
            # DimLieu
            ov = connections['cdc_ov'].cursor()
            ov.execute("SELECT DISTINCT nom_commune, nom_region, nom_province FROM revenu WHERE nom_commune IS NOT NULL")
            for com, reg, prov in ov.fetchall():
                fetch_or_create_unique(DimLieu, commune=com, region=reg, province=prov)
            # DimProduit
            cdc = connections['cdc_db'].cursor()
            cdc.execute("SELECT DISTINCT nom_substance FROM ancien_lp WHERE nom_substance IS NOT NULL")
            for (sub,) in cdc.fetchall():
                fetch_or_create_unique(DimProduit, nom_substance=sub)
        self.stdout.write("✅ Dimensions mises à jour")

        # --------------------
        # FAITS incrémental / full
        # --------------------
        if not full_load:
            last_exp = FactExportation.objects.aggregate(m=Max('temps__date_key'))['m'] or date(1970,1,1)
            last_ov  = FactOrdreVersement.objects.aggregate(m=Max('temps__date_key'))['m'] or date(1970,1,1)
            last_rev = FactRevenu.objects.aggregate(m=Max('temps__date_key'))['m'] or date(1970,1,1)
        else:
            last_exp = last_ov = last_rev = None
        # Exportations
        if full_load:
            cdc.execute("SELECT date_creation, nom_substance, id_lp, id_societe, id_direction, quantite, 1000.0 AS valeur, 'USD' AS devise FROM ancien_lp WHERE date_creation IS NOT NULL AND nom_substance IS NOT NULL")
        else:
            cdc.execute("SELECT date_creation, nom_substance, id_lp, id_societe, id_direction, quantite, 1000.0 AS valeur, 'USD' AS devise FROM ancien_lp WHERE date_creation > %s AND nom_substance IS NOT NULL", [last_exp])
        rows = cdc.fetchall()
        for dt, sub, lp_id, soc_id, dir_id, qty, val, dev in rows:
            temps = get_or_create_temps(dt)
            prod = fetch_or_create_unique(DimProduit, nom_substance=sub)
            lp   = fetch_or_create_unique(DimLP, id_lp=lp_id)
            soc  = fetch_or_create_unique(DimSociete, id_societe=soc_id)
            dirc = fetch_or_create_unique(DimDirection, id_direction=dir_id)
            FactExportation.objects.create(temps=temps, produit=prod, lp=lp, societe=soc, direction=dirc, quantite=qty or 0, valeur=val or 0, devise=dev)
        self.stdout.write(f"✅ Exportations (+{len(rows)})")
        # OV
        if full_load:
            ov.execute("SELECT date_emission, id_direction, id_lp, categorie_societe FROM ordre_versement WHERE date_emission IS NOT NULL")
        else:
            ov.execute("SELECT date_emission, id_direction, id_lp, categorie_societe FROM ordre_versement WHERE date_emission > %s", [last_ov])
        rows = ov.fetchall()
        for dt, dir_id, lp_id, cat in rows:
            temps = get_or_create_temps(dt)
            dirc = fetch_or_create_unique(DimDirection, id_direction=dir_id)
            lp   = fetch_or_create_unique(DimLP, id_lp=lp_id)
            FactOrdreVersement.objects.create(temps=temps, direction=dirc, lp=lp, montant=1000, type_lp=lp.type_lp, categorie_societe=cat)
        self.stdout.write(f"✅ OV (+{len(rows)})")
        # Revenus
        if full_load:
            ov.execute("SELECT date_insert, quantite, assiette, ristourne, redevance, nom_substance, nom_region, nom_commune FROM revenu WHERE date_insert IS NOT NULL AND nom_substance IS NOT NULL")
        else:
            ov.execute("SELECT date_insert, quantite, assiette, ristourne, redevance, nom_substance, nom_region, nom_commune FROM revenu WHERE date_insert > %s AND nom_substance IS NOT NULL", [last_rev])
        rows = ov.fetchall()
        for dt, qty, ass, ris, revv, sub, reg, com in rows:
            temps = get_or_create_temps(dt)
            prod = fetch_or_create_unique(DimProduit, nom_substance=sub)
            lieu = fetch_or_create_unique(DimLieu, region=reg, commune=com)
            permis = DimPermis.objects.first()
            FactRevenu.objects.create(temps=temps, produit=prod, lieu=lieu, permis=permis, quantite=qty or 0, assiette=ass or 0, ristourne=ris or 0, redevance=revv or 0)
        self.stdout.write(f"✅ Revenus (+{len(rows)})")

        self.stdout.write(self.style.SUCCESS("🎉 ETL complet terminé."))
