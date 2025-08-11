from django.utils import timezone
from rest_framework import serializers
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAdminUser
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import CustomUser
from .serializers import RegisterSerializer, UserSerializer

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        if self.user.status != "active":
            raise serializers.ValidationError("Compte en attente de validation.")
        data["username"] = self.user.username
        data["role"] = self.user.role or "agent"
        return data

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer

@api_view(['POST'])
@permission_classes([AllowAny])
def register_view(request):
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response({"message": "Compte créé. En attente de validation par l'administrateur."})
    return Response(serializer.errors, status=400)

@api_view(['GET'])
@permission_classes([IsAdminUser])
def list_users(request):
    status_filter = request.query_params.get('status')
    qs = CustomUser.objects.all().order_by('-created_at')
    if status_filter:
        qs = qs.filter(status=status_filter)
    serializer = UserSerializer(qs, many=True)
    return Response(serializer.data)

@api_view(['POST'])
@permission_classes([IsAdminUser])
def validate_user(request, user_id):
    user = CustomUser.objects.filter(id=user_id, status="pending").first()
    if not user:
        return Response({"error": "Utilisateur introuvable ou déjà validé"}, status=404)
    user.status = "active"
    user.last_login = timezone.now()
    user.save()  # important: sans update_fields pour resync is_active
    return Response({"success": "Utilisateur activé."})

@api_view(['DELETE'])
@permission_classes([IsAdminUser])
def delete_user(request, user_id):
    if request.user.id == user_id:
        return Response({"error": "Vous ne pouvez pas supprimer votre propre compte."}, status=400)
    try:
        user = CustomUser.objects.filter(id=user_id).first()
        if not user:
            return Response({"error": "Utilisateur introuvable."}, status=404)
        user.delete()
        return Response(status=204)
    except Exception as e:
        return Response({"error": "Erreur interne lors de la suppression."}, status=500)
