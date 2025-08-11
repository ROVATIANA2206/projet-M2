from django.core.management.base import BaseCommand
from django.db import connections, transaction
import unicodedata


def normalize(text):
    if not text:
        return None
    text = text.strip().upper()
    text = unicodedata.normalize('NFKD', text).encode('ASCII', 'ignore').decode('ASCII')
    return text


class Command(BaseCommand):
    help = "ETL incrémental pour la dimension dim_lieu"

    def handle(self, *args, **options):
        self.stdout.write("🚀 Début ETL dim_lieu...")

        with connections['cdc_ov'].cursor() as c_src, connections['warehouse'].cursor() as c_dest:
            # Extraire lieux uniques source (normalisés)
            c_src.execute("""
                SELECT DISTINCT nom_commune, nom_region, nom_province
                FROM revenu
            """)
            lieux_source_raw = c_src.fetchall()

            lieux_source = set()
            for commune, region, province in lieux_source_raw:
                lieux_source.add((normalize(commune), normalize(region), normalize(province)))

            # Extraire lieux déjà dans dim_lieu (normalisés)
            c_dest.execute("""
                SELECT id_lieu, commune, region, province FROM dim_lieu
            """)
            lieux_dim_raw = c_dest.fetchall()
            lieux_dim = set()
            for _, commune, region, province in lieux_dim_raw:
                lieux_dim.add((normalize(commune), normalize(region), normalize(province)))

            # Trouver les lieux manquants
            lieux_manquants = lieux_source - lieux_dim

            self.stdout.write(f"Lieux source uniques (normalisés): {len(lieux_source)}")
            self.stdout.write(f"Lieux déjà en dim_lieu: {len(lieux_dim)}")
            self.stdout.write(f"Lieux manquants à insérer: {len(lieux_manquants)}")

            if not lieux_manquants:
                self.stdout.write("Aucun lieu à insérer. ETL dim_lieu terminé.")
                return

            # Insérer les lieux manquants
            with transaction.atomic(using='warehouse'):
                for commune, region, province in lieux_manquants:
                    c_dest.execute("""
                        INSERT INTO dim_lieu (commune, region, province)
                        VALUES (%s, %s, %s)
                    """, [commune, region, province])

            self.stdout.write(f"✅ Inséré {len(lieux_manquants)} nouveaux lieux dans dim_lieu.")
            self.stdout.write("🎉 ETL dim_lieu terminé avec succès.")

