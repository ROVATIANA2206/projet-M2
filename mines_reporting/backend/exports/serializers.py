# exports/serializers.py
from rest_framework import serializers
from .models import AncienLp

class ExportationSerializer(serializers.ModelSerializer):
    class Meta:
        model = AncienLp
        fields = [
            'id_lp',        # clé primaire si besoin interne
            'type_lp',
            'numero_lp',
            'titulaire_lp',
           'nom_substance',
            'quantite',
            'unite',
        ]
