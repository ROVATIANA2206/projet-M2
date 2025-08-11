from datetime import timedelta, date
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import AncienLp
from .serializers import ExportationSerializer

# 📄 Liste des exportations
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def exportation_list(request):
    """
    Admin & Analyste : voient toutes les exportations.
    Agent : voit uniquement celles qu’il a validées.
    """
    user = request.user

    if user.role == 'agent':
        exports = AncienLp.objects.using("cdc_db").filter(user_validation_lp=user.username)
    else:
        exports = AncienLp.objects.using("cdc_db").all()

    serializer = ExportationSerializer(exports, many=True)
    return Response(serializer.data)


# ➕ Création d'une exportation (agent uniquement)
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def exportation_create(request):
    """
    Seuls les agents peuvent créer une exportation.
    Les données sont insérées dans la base `cdc_db`.
    """
    user = request.user

    if user.role != 'agent':
        return Response({'error': "Seuls les agents peuvent saisir des exportations."}, status=403)

    serializer = ExportationSerializer(data=request.data)
    if serializer.is_valid():
        AncienLp.objects.using("cdc_db").create(**serializer.validated_data)
        return Response({'success': "Exportation enregistrée."}, status=201)

    return Response(serializer.errors, status=400)


# 📊 Statistiques générales des exportations
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def export_stats(request):
    """
    Retourne le total d’exportations, les récentes (7j), 
    et les quantités totales en g, kg, t.
    """
    try:
        days = int(request.GET.get('days', 0))
    except ValueError:
        days = 0

    if days > 0:
        date_limite = date.today() - timedelta(days=days)
        queryset = AncienLp.objects.using('cdc_db').filter(date_insertion__gte=date_limite)
    else:
        queryset = AncienLp.objects.using('cdc_db').all()

    total = queryset.count()
    recent = queryset.filter(date_insertion__gte=date.today() - timedelta(days=7)).count()

    total_g = 0.0

    for obj in queryset:
        if obj.quantite is None or obj.unite is None:
            continue
        q = obj.quantite
        u = obj.unite.lower()

        if u == 'g':
            total_g += q
        elif u == 'kg':
            total_g += q * 1000
        elif u == 't':
            total_g += q * 1_000_000

    return Response({
        "total_exportations": total,
        "exportations_recentes_7j": recent,
        "total_quantite_en_g": round(total_g, 3),
        "total_quantite_en_kg": round(total_g / 1000, 3),
        "total_quantite_en_t": round(total_g / 1_000_000, 3),
    })
