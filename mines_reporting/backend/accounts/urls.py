from django.urls import path
from .views import register_view, CustomTokenObtainPairView, list_users, validate_user, delete_user

app_name = 'accounts'

urlpatterns = [
    path('register/', register_view),
    path('token/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    # Endpoints admin
    path('admin/users/', list_users),
    path('admin/users/<int:user_id>/validate/', validate_user),
    path('admin/users/<int:user_id>/', delete_user, name='delete_user'),
]
