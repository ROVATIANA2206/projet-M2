from django.core.management.base import BaseCommand
from warehouse_app.models import FactRevenu


# Définir les taux par type de permis
TAUX_REDEVANCE = {
    'e': 0.03,
    'pr': 0.05,
    'pre': 0.02
}

TAUX_RISTOURNE = 0.05  # 5% fixe


class Command(BaseCommand):
    help = "🔄 Calcule automatiquement la ristourne et redevance dans FactRevenu à partir de l’assiette"

    def handle(self, *args, **kwargs):
        self.stdout.write("🚀 Démarrage du calcul automatique des ristournes et redevances...")

        revenus = FactRevenu.objects.all()
        total = 0

        for rev in revenus:
            assiette = rev.assiette or 0

            # Récupérer le type de permis
            type_permis = rev.permis.type_permis if rev.permis else None
            taux_redevance = TAUX_REDEVANCE.get(type_permis, 0.01)  # taux par défaut 1%

            # Calcul
            ristourne = assiette * TAUX_RISTOURNE
            redevance = assiette * taux_redevance

            rev.ristourne = ristourne
            rev.redevance = redevance
            rev.save()

            total += 1

        self.stdout.write(self.style.SUCCESS(f"✅ {total} lignes mises à jour avec les bons montants."))
