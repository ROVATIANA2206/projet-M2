from rest_framework.views import APIView
from rest_framework.response import Response
from django.db.models import Sum
from django.db.models.functions import TruncMonth
from warehouse_app.models import FactExportation
from rest_framework.views import APIView
from rest_framework.response import Response
from django.db.models import Sum, Count, Avg
from django.db.models.functions import TruncMonth
from warehouse_app.models import FactExportation

class ExportOverviewView(APIView):
    """
    GET /api/exportations/overview/
    Renvoie : total exports, mois distincts, catégories distinctes, moyenne mensuelle
    """
    def get(self, request, format=None):
        total_qty = FactExportation.objects.aggregate(total=Sum('quantite'))['total'] or 0
        nb_mois   = FactExportation.objects\
                       .annotate(month=TruncMonth('temps__date_key'))\
                       .values('month').distinct().count()
        nb_cat    = FactExportation.objects.values('produit__categorie').distinct().count()
        moy_mois  = (
            FactExportation.objects
                .annotate(month=TruncMonth('temps__date_key'))
                .values('month')
                .annotate(month_sum=Sum('quantite'))
                .aggregate(avg=Avg('month_sum'))['avg']
            ) or 0

        return Response({
            'total_quantity': total_qty,
            'distinct_months': nb_mois,
            'distinct_categories': nb_cat,
            'avg_per_month': round(moy_mois,2)
        })

class ExportSummaryView(APIView):
    """
    GET /api/exportations/export-summary/
    Retourne le volume d'exportation total par mois.
    """
    def get(self, request, format=None):
        qs = (
            FactExportation.objects
                .annotate(month=TruncMonth('temps__date_key'))
                .values('month')
                .annotate(quantity=Sum('quantite'))
                .order_by('month')
        )
        data = [
            {"month": item['month'].strftime("%Y-%m"), "quantity": item['quantity']}
            for item in qs
        ]
        return Response(data)


class ExportCategoryView(APIView):
    """
    GET /api/exportations/export-category/
    Retourne la répartition des exportations par catégorie.
    """
    def get(self, request, format=None):
        qs = (
            FactExportation.objects
                .values('produit__categorie')
                .annotate(value=Sum('quantite'))
                .order_by('-value')
        )
        data = [
            {"category": item['produit__categorie'] or "N/A", "value": item['value']}
            for item in qs
        ]
        return Response(data)


from rest_framework.views import APIView
from rest_framework.response import Response
from warehouse_app.models import FactExportation, FactOrdreVersement, FactRevenu

class FactExportationList(APIView):
    """GET /api/exportations/facts/exportations/"""
    def get(self, request, format=None):
        qs = (
            FactExportation.objects
            .select_related('temps','produit','lp','societe','direction')
            .all()
        )
        data = []
        for f in qs:
            data.append({
                'id': f.id_fact,
                'date': f.temps.date_key.strftime("%Y-%m-%d"),
                'substance': f.produit.nom_substance,
                'quantite': f.quantite,
                'valeur': f.valeur,
                'devise': f.devise,
                'numero_lp': f.lp.numero_lp,
                'societe': f.societe.nom,
                'direction': f.direction.nom_direction,
            })
        return Response(data)


class FactOVList(APIView):
    """GET /api/exportations/facts/ov/"""
    def get(self, request, format=None):
        qs = (
            FactOrdreVersement.objects
            .select_related('temps','lp','direction')
            .all()
        )
        data = []
        for f in qs:
            data.append({
                'id': f.id_fact,
                'date': f.temps.date_key.strftime("%Y-%m-%d"),
                'montant': f.montant,
                'type_lp': f.type_lp,
                'categorie_societe': f.categorie_societe,
                'numero_lp': f.lp.numero_lp,
                'direction': f.direction.nom_direction,
            })
        return Response(data)


class FactRevenuList(APIView):
    """GET /api/exportations/facts/revenus/"""
    def get(self, request, format=None):
        qs = (
            FactRevenu.objects
            .select_related('temps','produit','lieu','permis')
            .all()
        )
        data = []
        for f in qs:
            data.append({
                'id': f.id_fact,
                'date': f.temps.date_key.strftime("%Y-%m-%d"),
                'substance': f.produit.nom_substance,
                'quantite': f.quantite,
                'assiette': f.assiette,
                'ristourne': f.ristourne,
                'redevance': f.redevance,
                'region': f.lieu.region,
                'commune': f.lieu.commune,
                'type_permis': f.permis.type_permis,
            })
        return Response(data)


from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from django.core.management import call_command
import logging

logger = logging.getLogger(__name__)

@api_view(['POST'])
@permission_classes([IsAdminUser])
def run_etl_view(request):
    """
    Lance la commande `manage.py etl_full` (mode incrémental).
    Accessible uniquement aux admins.
    """
    try:
        # si tu veux forcer le full-load, tu peux passer ['--full']
        call_command('etl_full')
        return Response({"status": "success", "message": "ETL exécuté avec succès."})
    except Exception as e:
        logger.exception("Erreur durant l'ETL manuel")
        return Response(
            {"status": "error", "message": f"Échec de l'ETL : {str(e)}"},
            status=500
        )
