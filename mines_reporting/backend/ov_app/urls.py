# ov_app/urls.py
from django.urls import path
from .views import (
    list_ordre_versement, list_directions, ov_by_direction,
    revenus_par_commune,  ov_count_by_direction,      # ← nouveau import
)

urlpatterns = [
    path('ordre_versement/',              list_ordre_versement,   name='list-ov'),
    path('directions/',                  list_directions,        name='list-directions'),
    path('ordre_versement/direction/<int:id_direction>/', ov_by_direction, name='ov-by-direction'),
    path('revenus_par_commune/',          revenus_par_commune,    name='revenus-par-commune'),  # ← nouveau
    # ov_app/urls.py
    path("ov_count_by_direction/", ov_count_by_direction, name="ov-count-by-dir"),


]
