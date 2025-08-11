from django.core.management.base import BaseCommand
from django.core.management import call_command


class Command(BaseCommand):
    help = "🚀 Exécute tous les ETL (dimensions, faits, calculs)"

    def handle(self, *args, **kwargs):
        self.stdout.write("🚀 Lancement global des ETL...")

        etls = [
            'etl_dim_permis',
            'etl_dim_lieu',
            'etl_facts',
            'etl_exo',
            'etl_calc_revenus'
        ]

        for etl in etls:
            try:
                self.stdout.write(f"➡️ Exécution : {etl}")
                call_command(etl)
            except Exception as e:
                self.stderr.write(self.style.ERROR(f"❌ Échec de {etl} : {e}"))

        self.stdout.write(self.style.SUCCESS("🎉 Tous les ETL ont été exécutés."))
