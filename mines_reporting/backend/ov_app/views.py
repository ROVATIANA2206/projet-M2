# ov_app/views.py
from django.db.models import Sum
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .models import OrdreVersement, Direction
from .serializers import OrdreVersementSerializer, DirectionSerializer

from rest_framework import status

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def list_ordre_versement(request):
    print("🔍 Utilisateur :", request.user)
    print("🔐 Authentifié :", request.user.is_authenticated)
    
    try:
        if not request.user.is_authenticated:
            return Response({'error': 'Utilisateur non authentifié'}, status=status.HTTP_401_UNAUTHORIZED)

        ov = OrdreVersement.objects.using('cdc_ov').all()
        serializer = OrdreVersementSerializer(ov, many=True)
        return Response(serializer.data)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def list_directions(request):
    dirs = Direction.objects.using('cdc_ov').all()
    return Response(DirectionSerializer(dirs, many=True).data)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def ov_by_direction(request, id_direction):
    ov = OrdreVersement.objects.using('cdc_ov').filter(id_direction=id_direction)
    return Response(OrdreVersementSerializer(ov, many=True).data)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def revenus_par_commune(request):
    qs = (OrdreVersement.objects.using('cdc_ov')
            .values("lieu_emission")
            .annotate(total_revenu=Sum("revenu"))  # ↙︎ remplace par Sum("quantite") si tu n’as pas revenu
            .order_by("-total_revenu"))
    return Response(list(qs))



# ov_app/views.py   (ajoute)
from django.db.models import Count
from .models import OrdreVersement

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def ov_count_by_direction(request):
    data = (
        OrdreVersement.objects.using('cdc_ov')
        .values('id_direction')
        .annotate(total_ov=Count('id_ov'))
    )
    return Response(list(data))
