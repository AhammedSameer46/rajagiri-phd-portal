from django.db import transaction

from rest_framework import (
    filters,
    mixins,
    viewsets,
)
from rest_framework.exceptions import ValidationError
from rest_framework.parsers import (
    FormParser,
    JSONParser,
    MultiPartParser,
)
from rest_framework.permissions import IsAuthenticated

from apps.academics.models import StudyMode
from apps.academics.pagination import AcademicPagination

from .models import (
    AdmissionWindow,
    AdmissionOffering,
    DocumentRequirement,
    DocumentApplicability,
)

from .permissions import AdmissionManagementPermission

from .mixins import AdmissionNoticeDownloadMixin

from .serializers import (
    AdmissionWindowSerializer,
    AdmissionOfferingSerializer,
    DocumentRequirementSerializer,
)


# Common admission management API configuration

class BaseAdmissionManagementViewSet(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    viewsets.GenericViewSet
):

    permission_classes = [
        IsAuthenticated,
        AdmissionManagementPermission,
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

    # Validate positive integer query parameters

    def get_integer_filter(self, parameter):

        value = self.request.query_params.get(parameter)

        if value is None:
            return None

        try:

            value = int(value)

            if not 1 <= value <= 9223372036854775807:
                raise ValueError

        except (ValueError, TypeError):

            raise ValidationError({
                parameter: "Enter a valid positive integer ID."
            })

        return value

    # Validate boolean query parameters

    def get_boolean_filter(self, parameter):

        value = self.request.query_params.get(parameter)

        if value is None:
            return None

        value = value.strip().lower()

        if value == "true":
            return True

        if value == "false":
            return False

        raise ValidationError({
            parameter: "Use true or false."
        })

    # Validate choice-based query parameters

    def get_choice_filter(self, parameter, choices):

        value = self.request.query_params.get(parameter)

        if value is None:
            return None

        value = value.strip().upper()

        if value not in choices:

            raise ValidationError({
                parameter: (
                    "Allowed values are "
                    + ", ".join(choices)
                    + "."
                )
            })

        return value

    # Apply transactions to write operations

    @transaction.atomic
    def create(self, request, *args, **kwargs):

        return super().create(
            request,
            *args,
            **kwargs
        )

    @transaction.atomic
    def update(self, request, *args, **kwargs):

        return super().update(
            request,
            *args,
            **kwargs
        )


# Admission Window Management API

class AdmissionWindowViewSet(
    AdmissionNoticeDownloadMixin,
    BaseAdmissionManagementViewSet
):
    queryset = AdmissionWindow.objects.select_related(
        "admission_batch",
        "admission_batch__academic_year",
        "created_by",
        "updated_by",
    )

    serializer_class = AdmissionWindowSerializer

    parser_classes = [
        JSONParser,
        MultiPartParser,
        FormParser,
    ]

    search_fields = [
        "title",
        "admission_batch__name",
        "admission_batch__academic_year__name",
        "instructions",
    ]

    ordering_fields = [
        "id",
        "title",
        "opens_at",
        "closes_at",
        "created_at",
        "updated_at",
    ]

    ordering = [
        "-opens_at",
        "-id",
    ]

    def get_queryset(self):

        queryset = super().get_queryset()

        # Filter by enabled status

        is_enabled = self.get_boolean_filter(
            "is_enabled"
        )

        if is_enabled is not None:

            queryset = queryset.filter(
                is_enabled=is_enabled
            )

        # Filter by admission batch

        admission_batch = self.get_integer_filter(
            "admission_batch"
        )

        if admission_batch is not None:

            queryset = queryset.filter(
                admission_batch_id=admission_batch
            )

        # Filter by academic year

        academic_year = self.get_integer_filter(
            "academic_year"
        )

        if academic_year is not None:

            queryset = queryset.filter(
                admission_batch__academic_year_id=academic_year
            )

        return queryset

    # Automatically record the creating administrator

    def perform_create(self, serializer):

        serializer.save(
            created_by=self.request.user
        )

    # Automatically record the updating administrator

    def perform_update(self, serializer):

        serializer.save(
            updated_by=self.request.user
        )


# Admission Offering Management API

class AdmissionOfferingViewSet(
    BaseAdmissionManagementViewSet
):

    queryset = AdmissionOffering.objects.select_related(
        "admission_window",
        "admission_window__admission_batch",
        "admission_window__admission_batch__academic_year",
        "department",
        "research_discipline",
    )

    serializer_class = AdmissionOfferingSerializer

    search_fields = [
        "admission_window__title",
        "department__name",
        "department__code",
        "research_discipline__name",
        "research_discipline__code",
    ]

    ordering_fields = [
        "id",
        "admission_window_id",
        "department__name",
        "research_discipline__name",
        "study_mode",
        "created_at",
        "updated_at",
    ]

    ordering = [
        "admission_window_id",
        "department__name",
        "research_discipline__name",
        "study_mode",
        "id",
    ]

    def get_queryset(self):

        queryset = super().get_queryset()

        # Filter by active status

        is_active = self.get_boolean_filter(
            "is_active"
        )

        if is_active is not None:

            queryset = queryset.filter(
                is_active=is_active
            )

        # Filter by admission window

        admission_window = self.get_integer_filter(
            "admission_window"
        )

        if admission_window is not None:

            queryset = queryset.filter(
                admission_window_id=admission_window
            )

        # Filter by department

        department = self.get_integer_filter(
            "department"
        )

        if department is not None:

            queryset = queryset.filter(
                department_id=department
            )

        # Filter by research discipline

        research_discipline = self.get_integer_filter(
            "research_discipline"
        )

        if research_discipline is not None:

            queryset = queryset.filter(
                research_discipline_id=research_discipline
            )

        # Filter by study mode

        study_mode = self.get_choice_filter(
            "study_mode",
            StudyMode.values
        )

        if study_mode is not None:

            queryset = queryset.filter(
                study_mode=study_mode
            )

        return queryset


# Document Requirement Management API

class DocumentRequirementViewSet(
    BaseAdmissionManagementViewSet
):

    queryset = DocumentRequirement.objects.select_related(
        "admission_window",
        "admission_window__admission_batch",
        "admission_window__admission_batch__academic_year",
    )

    serializer_class = DocumentRequirementSerializer

    search_fields = [
        "name",
        "description",
        "admission_window__title",
    ]

    ordering_fields = [
        "id",
        "name",
        "display_order",
        "max_size_mb",
        "created_at",
        "updated_at",
    ]

    ordering = [
        "admission_window_id",
        "display_order",
        "name",
        "id",
    ]

    def get_queryset(self):

        queryset = super().get_queryset()

        # Filter by active status

        is_active = self.get_boolean_filter(
            "is_active"
        )

        if is_active is not None:

            queryset = queryset.filter(
                is_active=is_active
            )

        # Filter by admission window

        admission_window = self.get_integer_filter(
            "admission_window"
        )

        if admission_window is not None:

            queryset = queryset.filter(
                admission_window_id=admission_window
            )

        # Filter by mandatory or optional requirement

        is_required = self.get_boolean_filter(
            "is_required"
        )

        if is_required is not None:

            queryset = queryset.filter(
                is_required=is_required
            )

        # Filter by applicable study mode

        applicable_to = self.get_choice_filter(
            "applicable_to",
            DocumentApplicability.values
        )

        if applicable_to is not None:

            queryset = queryset.filter(
                applicable_to=applicable_to
            )

        return queryset