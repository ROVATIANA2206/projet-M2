# accounts/signals.py
from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import CustomUser

@receiver(post_save, sender=CustomUser)
def set_pending(sender, instance, created, **kwargs):
    if created and instance.status != "pending":
        instance.status = "pending"
        instance.save(update_fields=["status"])
