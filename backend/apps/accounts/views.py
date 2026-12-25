from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from .serializers import UserSerializer
from .permissions import HasPortalRole

from .roles import (
    CENTRAL_ADMIN,
    IT_ADMIN,
    RESEARCH_GUIDE,
    SCHOLAR,
)


# Current authenticated user

class CurrentUserView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        serializer = UserSerializer(request.user)

        return Response(serializer.data)


# Scholar permission test

class ScholarTestView(APIView):

    permission_classes = [
        IsAuthenticated,
        HasPortalRole,
    ]

    required_roles = (SCHOLAR,)

    def get(self, request):

        return Response({
            "message": "Scholar access granted."
        })


# Research Guide permission test

class GuideTestView(APIView):

    permission_classes = [
        IsAuthenticated,
        HasPortalRole,
    ]

    required_roles = (RESEARCH_GUIDE,)

    def get(self, request):

        return Response({
            "message": "Research Guide access granted."
        })


# Central Administrator permission test

class CentralAdminTestView(APIView):

    permission_classes = [
        IsAuthenticated,
        HasPortalRole,
    ]

    required_roles = (CENTRAL_ADMIN,)

    def get(self, request):

        return Response({
            "message": "Central Administrator access granted."
        })


# IT Administrator permission test

class ITAdminTestView(APIView):

    permission_classes = [
        IsAuthenticated,
        HasPortalRole,
    ]

    required_roles = (IT_ADMIN,)

    def get(self, request):

        return Response({
            "message": "IT Administrator access granted."
        })