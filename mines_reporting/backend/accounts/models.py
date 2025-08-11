from django.contrib.auth.models import AbstractUser
from django.db import models

class CustomUser(AbstractUser):
    ROLE_CHOICES = [
        ('admin', 'Administrateur'),
        ('agent', 'Agent de terrain'),
        ('analyste', 'Analyste'),
    ]
    STATUS_CHOICES = [
        ('pending', 'En attente'),
        ('active', 'Actif'),
        ('rejected', 'Rejeté'),
    ]

    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='agent')
    contact = models.CharField(max_length=20, blank=True, null=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='pending')
    created_at = models.DateTimeField(auto_now_add=True)

    is_active = models.BooleanField(default=False)

    def save(self, *args, **kwargs):
        self.is_active = (self.status == 'active')
        super().save(*args, **kwargs)

    def __str__(self):
        return self.username
