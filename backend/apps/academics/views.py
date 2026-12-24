from django.db.models import Prefetch

from rest_framework import filters, mixins, viewsets
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.roles import (
    CENTRAL_ADMIN,
    get_portal_roles,
)

from .models import (
    Department,
    ResearchDiscipline,
    AcademicYear,
    AdmissionBatch,
    Regulation,
    StudyMode,
)

from .serializers import (
    DepartmentSerializer,
    ResearchDisciplineSerializer,
    AcademicYearSerializer,
    AdmissionBatchSerializer,
    RegulationSerializer,
)

from .permissions import AcademicMasterPermission
from .pagination import AcademicPagination


# Common academic API configuration

class BaseAcademicViewSet(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    viewsets.GenericViewSet
):

    permission_classes = [
        IsAuthenticated,
        AcademicMasterPermission,
    ]

    pagination_class = AcademicPagination

    filter_backends = [
        filters.SearchFilter,
        filters.OrderingFilter,
    ]

    http_method_names = [
        "get",
        "post",
        "put",
        "patch",
        "head",
        "options",
    ]

    def is_central_admin(self):

        return CENTRAL_ADMIN in get_portal_roles(
            self.request.user
        )

    def get_queryset(self):

        queryset = super().get_queryset()

        # Other portal roles can only view active records
        if not self.is_central_admin():
            return queryset.filter(is_active=True)

        # Central Administrator can filter by status
        status_filter = self.request.query_params.get(
            "is_active"
        )

        if status_filter is not None:

            status_filter = status_filter.lower()

            if status_filter == "true":
                queryset = queryset.filter(is_active=True)

            elif status_filter == "false":
                queryset = queryset.filter(is_active=False)

            else:
                raise ValidationError({
                    "is_active": "Use true or false."
                })

        return queryset


# Department API

class DepartmentViewSet(BaseAcademicViewSet):

    queryset = Department.objects.all()

    serializer_class = DepartmentSerializer

    search_fields = [
        "code",
        "name",
    ]

    ordering_fields = [
        "id",
        "code",
        "name",
        "created_at",
        "updated_at",
    ]

    ordering = ["name", "id"]


# Research Discipline API

class ResearchDisciplineViewSet(BaseAcademicViewSet):

    queryset = ResearchDiscipline.objects.all()

    serializer_class = ResearchDisciplineSerializer

    search_fields = [
        "code",
        "name",
    ]

    ordering_fields = [
        "id",
        "code",
        "name",
        "created_at",
    ]

    ordering = ["name", "id"]

    def get_queryset(self):

        queryset = super().get_queryset()

        departments = Department.objects.all()

        if not self.is_central_admin():

            departments = departments.filter(
                is_active=True
            )

        queryset = queryset.prefetch_related(
            Prefetch(
                "departments",
                queryset=departments
            )
        )

        department_id = self.request.query_params.get(
            "department"
        )

        if department_id is not None:

            try:
                department_id = int(department_id)

                if not 1 <= department_id <= 9223372036854775807:
                    raise ValueError

            except ValueError:
                raise ValidationError({
                    "department": "Enter a valid department ID."
                })

            queryset = queryset.filter(
                departments__in=departments.filter(
                    id=department_id
                )
            )

        return queryset


# Academic Year API

class AcademicYearViewSet(BaseAcademicViewSet):

    queryset = AcademicYear.objects.all()

    serializer_class = AcademicYearSerializer

    search_fields = [
        "name",
    ]

    ordering_fields = [
        "id",
        "name",
        "start_date",
        "end_date",
        "created_at",
    ]

    ordering = ["-start_date", "id"]


# Admission Batch API

class AdmissionBatchViewSet(BaseAcademicViewSet):

    queryset = AdmissionBatch.objects.select_related(
        "academic_year"
    )

    serializer_class = AdmissionBatchSerializer

    search_fields = [
        "name",
        "academic_year__name",
    ]

    ordering_fields = [
        "id",
        "name",
        "admission_date",
        "created_at",
    ]

    ordering = ["-admission_date", "id"]

    def get_queryset(self):

        queryset = super().get_queryset()

        if not self.is_central_admin():

            queryset = queryset.filter(
                academic_year__is_active=True
            )

        academic_year_id = self.request.query_params.get(
            "academic_year"
        )

        if academic_year_id is not None:

            try:
                academic_year_id = int(academic_year_id)

                if not 1 <= academic_year_id <= 9223372036854775807:
                    raise ValueError

            except ValueError:
                raise ValidationError({
                    "academic_year": "Enter a valid academic year ID."
                })

            queryset = queryset.filter(
                academic_year_id=academic_year_id
            )

        return queryset


# Regulation API

class RegulationViewSet(BaseAcademicViewSet):

    queryset = Regulation.objects.all()

    serializer_class = RegulationSerializer

    search_fields = [
        "code",
        "name",
        "description",
    ]

    ordering_fields = [
        "id",
        "code",
        "name",
        "effective_from",
        "effective_to",
        "created_at",
    ]

    ordering = ["-effective_from", "id"]


# Study Mode API

class StudyModeView(APIView):

    permission_classes = [
        IsAuthenticated,
        AcademicMasterPermission,
    ]

    def get(self, request):

        study_modes = [
            {
                "value": value,
                "label": label,
            }
            for value, label in StudyMode.choices
        ]

        return Response(study_modes)