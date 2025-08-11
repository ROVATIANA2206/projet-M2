# ov_app/serializers.py
from rest_framework import serializers
from .models import OrdreVersement, Direction

class OrdreVersementSerializer(serializers.ModelSerializer):
    class Meta:
        model  = OrdreVersement
        fields = [
            "id_ov", "num_ov", "date_emission",
            "id_direction", "id_redevable",
            
            "categorie_societe",
            "lieu_emission",
        ]

class DirectionSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Direction
        fields = ["id_direction", "nom_direction", "sigle_direction", "type_direction", "mission"]
