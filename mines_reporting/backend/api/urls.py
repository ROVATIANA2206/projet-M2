from django.urls import path, include
from .views import overview_stats
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

urlpatterns = [
    path('accounts/', include('accounts.urls')),
    path('exports/', include('exports.urls')),
    path('ov/', include('ov_app.urls')),

    # DWH via warehouse_app
   path('exportations/', include('warehouse_app.urls')),

    # Authentification JWT
    path('stats/overview/', overview_stats, name='overview-stats'),
    path('token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
]
