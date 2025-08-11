from celery import shared_task
from django.db import connections
from django.db.models import Max
from django.core.management import call_command
from warehouse_app.models import DimTemps

@shared_task
def check_and_run_etl():
    """
    Vérifie les sources et lance l'ETL incrémental si de nouvelles dates existent.
    """
    last_dwh = DimTemps.objects.aggregate(latest=Max('date_key'))['latest']

    cursors = {
        'cdc_db':    ("SELECT MAX(date_creation) FROM ancien_lp", 'cdc_db'),
        'cdc_ov_ov': ("SELECT MAX(date_emission) FROM ordre_versement", 'cdc_ov'),
        'cdc_ov_rev':("SELECT MAX(date_insert) FROM revenu", 'cdc_ov'),
        'ip1_db':    ("SELECT MAX(date_octroi_permis_e) FROM permis_e", 'ip1_db'),
    }

    needs_etl = False
    for _, (sql, db_alias) in cursors.items():
        with connections[db_alias].cursor() as cur:
            cur.execute(sql)
            src_max = cur.fetchone()[0]  # peut être date or datetime
            if src_max:
                # Normaliser en date si nécessaire
                if hasattr(src_max, "date"):
                    src_val = src_max.date()
                else:
                    src_val = src_max
                if last_dwh is None or src_val > last_dwh:
                    needs_etl = True
                    break

    if needs_etl:
        # incrémental (sans --full)
        call_command('etl_full')
        return "ETL exécuté (incrémental)"
    return "Aucune donnée nouvelle, ETL non lancé"
