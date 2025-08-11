# accounts/management/commands/purge_pending.py
from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta
from accounts.models import CustomUser

class Command(BaseCommand):
    help = "Supprime les comptes en attente depuis plus de 5 minutes"

    def handle(self, *args, **options):
        limit = timezone.now() - timedelta(minutes=5)
        qs = CustomUser.objects.filter(status="pending", created_at__lt=limit)
        deleted, _ = qs.delete()
        self.stdout.write(self.style.SUCCESS(f"{deleted} comptes supprimés."))
