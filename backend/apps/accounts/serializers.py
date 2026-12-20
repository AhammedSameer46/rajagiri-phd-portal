from rest_framework import serializers
from .models import User


class UserSerializer(serializers.ModelSerializer):

    roles = serializers.SlugRelatedField(
        source="groups",
        many=True,
        read_only=True,
        slug_field="name"
    )

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "roles",
        ]
        read_only_fields = fields