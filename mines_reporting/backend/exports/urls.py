from django.urls import path
from .views import exportation_list, exportation_create, export_stats

urlpatterns = [
    path('list/', exportation_list, name='exportation-list'),
    path('create/', exportation_create, name='exportation-create'),
    path('stats/', export_stats, name='export_stats'), 
]
