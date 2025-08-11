from django.core.management.base import BaseCommand
from accounts.models import CustomUser
from django.contrib.auth.hashers import make_password

class Command(BaseCommand):
    help = 'Créer un superuser avec rôle admin défini automatiquement'

    def add_arguments(self, parser):
        parser.add_argument('--username', type=str, required=True, help='Nom d\'utilisateur')
        parser.add_argument('--email', type=str, required=True, help='Email')
        parser.add_argument('--password', type=str, required=True, help='Mot de passe')
        parser.add_argument('--role', type=str, default='admin', help='Rôle du superuser (default: admin)')

    def handle(self, *args, **options):
        username = options['username']
        email = options['email']
        password = options['password']
        role = options['role']

        if CustomUser.objects.filter(username=username).exists():
            self.stdout.write(self.style.ERROR(f"Utilisateur '{username}' existe déjà."))
            return

        user = CustomUser(
            username=username,
            email=email,
            role=role,
            is_staff=True,
            is_superuser=True,
            is_active=True,
        )
        user.password = make_password(password)
        user.save()

        self.stdout.write(self.style.SUCCESS(f"Superuser '{username}' créé avec rôle '{role}'"))
