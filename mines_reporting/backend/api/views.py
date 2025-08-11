# api/views.py
from datetime import timedelta
from django.utils import timezone
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from exports.models import AncienLp
from accounts.models import CustomUser

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def overview_stats(request):
    # total exportations (CDC)
    total_exports = AncienLp.objects.using('cdc_db').count()

    # total utilisateurs
    total_users = CustomUser.objects.count()

    # 4 utilisateurs récents (connexion < 30 j, is_active)
    thirty_days_ago = timezone.now() - timedelta(days=30)
    recents_qs = (CustomUser.objects
                  .filter(is_active=True, last_login__gte=thirty_days_ago)
                  .order_by('-last_login')[:4])

    recent_users = [
        {
            "username": u.username,
            "role": u.role or "admin",
            "last_login": u.last_login,
        }
        for u in recents_qs
    ]

    return Response({
        "total_exports": total_exports,
        "total_users": total_users,
        "recent_users": recent_users,
    })
