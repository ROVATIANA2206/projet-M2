# warehouse_app/urls.py
from django.urls import path
from warehouse_app.views import (
    ExportOverviewView,
    ExportSummaryView,
    ExportCategoryView,
    FactExportationList,
    FactOVList,
    FactRevenuList,
    run_etl_view,  # fonction
)

urlpatterns = [
    path('overview/',        ExportOverviewView.as_view(),  name='export-overview'),
    path('export-summary/',  ExportSummaryView.as_view(),   name='export-summary'),
    path('export-category/', ExportCategoryView.as_view(),  name='export-category'),

    # Nouveaux endpoints “faits”
    path('facts/exportations/', FactExportationList.as_view(), name='facts-exportations'),
    path('facts/ov/',           FactOVList.as_view(),           name='facts-ov'),
    path('facts/revenus/',      FactRevenuList.as_view(),       name='facts-revenus'),

    # Exécution manuelle de l’ETL (function-based view)
    path('run-etl/', run_etl_view, name='run-etl'),
]
