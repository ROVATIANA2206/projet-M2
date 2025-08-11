from django.core.management.base import BaseCommand
from django.db import connections
from warehouse_app.models import DimPermis


class Command(BaseCommand):
    help = "🚀 ETL pour la dimension Permis (permis_e, pr, pre)"

    def handle(self, *args, **kwargs):
        self.stdout.write("🚀 Début du chargement de DimPermis...")

        try:
            ip1_cursor = connections['ip1_db'].cursor()
            total = 0

            # ---------- permis_e ----------
            ip1_cursor.execute("""
                SELECT id_permis_e, titre_permis_e, classification_permis_e, date_octroi_permis_e, fin_validite_permis_e, en_cours_permis_e
                FROM permis_e
            """)
            rows = ip1_cursor.fetchall()
            for r in rows:
                DimPermis.objects.update_or_create(
                    id_permis=1000000 + r[0],
                    defaults={
                        'titre': str(r[1]) if r[1] else "N/A",
                        'type_permis': 'e',
                        'classification': r[2],
                        'date_octroi': r[3],
                        'date_fin': r[4],
                        'en_cours': r[5]
                    }
                )
            total += len(rows)
            self.stdout.write(f"✅ permis_e : {len(rows)} lignes")

            # ---------- pr ----------
            ip1_cursor.execute("""
                SELECT id_pr, titre_pr, classification_pr, date_octroi_pr, fin_validite_pr, en_cours_pr
                FROM pr
            """)
            rows = ip1_cursor.fetchall()
            for r in rows:
                DimPermis.objects.update_or_create(
                    id_permis=2000000 + r[0],
                    defaults={
                        'titre': r[1],
                        'type_permis': 'pr',
                        'classification': r[2],
                        'date_octroi': r[3],
                        'date_fin': r[4],
                        'en_cours': r[5]
                    }
                )
            total += len(rows)
            self.stdout.write(f"✅ pr : {len(rows)} lignes")

            # ---------- pre ----------
            ip1_cursor.execute("""
                SELECT id_pre, titre_pre, classification_pre, date_octroi_pre, fin_validite_pre
                FROM pre
            """)
            rows = ip1_cursor.fetchall()
            for r in rows:
                DimPermis.objects.update_or_create(
                    id_permis=3000000 + r[0],
                    defaults={
                        'titre': str(r[1]) if r[1] else "N/A",
                        'type_permis': 'pre',
                        'classification': r[2],
                        'date_octroi': r[3],
                        'date_fin': r[4],
                        'en_cours': None
                    }
                )
            total += len(rows)
            self.stdout.write(f"✅ pre : {len(rows)} lignes")

            self.stdout.write(self.style.SUCCESS(f"🎉 {total} permis insérés dans DimPermis."))

        except Exception as e:
            self.stderr.write(self.style.ERROR(f"❌ Erreur ETL Permis : {e}"))
