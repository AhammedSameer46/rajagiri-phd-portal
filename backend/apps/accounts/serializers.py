from rest_framework import serializers

from .models import User
from .roles import get_portal_roles


class UserSerializer(serializers.ModelSerializer):

    roles = serializers.SerializerMethodField()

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

    def get_roles(self, obj):

        return get_portal_roles(obj)