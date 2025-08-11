# accounts/tasks.py
from datetime import timedelta
from django.utils import timezone
from .models import CustomUser

def delete_expired_pending():
    limit = timezone.now() - timedelta(minutes=5)
    qs = CustomUser.objects.filter(status="pending", created_at__lt=limit)
    deleted, _ = qs.delete()
    return f"{deleted} comptes pendings supprimés"
