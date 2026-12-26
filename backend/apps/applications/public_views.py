from django.db.models import Exists, F, OuterRef

from rest_framework import (
    filters,
    viewsets,
)

from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response

from apps.academics.models import StudyMode
from apps.academics.pagination import AcademicPagination

from .models import (
    AdmissionWindow,
    AdmissionOffering,
    DocumentRequirement,
    DocumentApplicability,
)

from .permissions import PublicAdmissionPermission

from .mixins import AdmissionNoticeDownloadMixin

from .public_serializers import (
    PublicAdmissionWindowSerializer,
    PublicAdmissionOfferingSerializer,
    PublicDocumentRequirementSerializer,
)


# Eligible admission offerings

def get_eligible_offerings():

    return AdmissionOffering.objects.filter(
        is_active=True,
        department__is_active=True,
        research_discipline__is_active=True,
        research_discipline__departments__id=F(
            "department_id"
        )
    )


# Publicly visible admission windows

def get_published_windows():

    eligible_offerings = get_eligible_offerings().filter(
        admission_window_id=OuterRef("pk")
    )

    return (
        AdmissionWindow.objects.select_related(
            "admission_batch",
            "admission_batch__academic_year",
        )
        .filter(
            is_enabled=True,
            admission_batch__is_active=True,
            admission_batch__academic_year__is_active=True,
        )
        .filter(
            Exists(eligible_offerings)
        )
    )


# Public admission discovery API

class PublicAdmissionWindowViewSet(
    AdmissionNoticeDownloadMixin,
    viewsets.ReadOnlyModelViewSet
):

    serializer_class = PublicAdmissionWindowSerializer

    authentication_classes = []

    permission_classes = [
        PublicAdmissionPermission,
    ]

    pagination_class = AcademicPagination

    filter_backends = [
        filters.SearchFilter,
        filters.OrderingFilter,
    ]

    http_method_names = [
        "get",
        "head",
        "options",
    ]

    search_fields = [
        "title",
        "admission_batch__name",
        "admission_batch__academic_year__name",
    ]

    ordering_fields = [
        "id",
        "title",
        "opens_at",
        "closes_at",
    ]

    ordering = [
        "-opens_at",
        "-id",
    ]

    def get_queryset(self):

        return get_published_windows()

    # Apply search and ordering only to the window list

    def filter_queryset(self, queryset):

        if self.action == "list":

            return super().filter_queryset(queryset)

        return queryset

    # Validate positive integer filters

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

    # Validate study mode

    def get_study_mode_filter(self):

        value = self.request.query_params.get(
            "study_mode"
        )

        if value is None:
            return None

        value = value.strip().upper()

        if value not in StudyMode.values:

            raise ValidationError({
                "study_mode": (
                    "Allowed values are FULL_TIME "
                    "and PART_TIME."
                )
            })

        return value

    # Common response for nested resource lists

    def get_nested_response(
        self,
        queryset,
        serializer_class
    ):

        page = self.paginate_queryset(queryset)

        if page is not None:

            serializer = serializer_class(
                page,
                many=True,
                context=self.get_serializer_context()
            )

            return self.get_paginated_response(
                serializer.data
            )

        serializer = serializer_class(
            queryset,
            many=True,
            context=self.get_serializer_context()
        )

        return Response(serializer.data)

    # Public admission offerings

    @action(
        detail=True,
        methods=["get"],
        url_path="offerings",
        url_name="offerings",
    )
    def offerings(self, request, pk=None):

        # Verify parent admission window visibility

        window = self.get_object()

        queryset = (
            get_eligible_offerings()
            .filter(
                admission_window_id=window.pk
            )
            .select_related(
                "admission_window",
                "admission_window__admission_batch",
                "admission_window__admission_batch__academic_year",
                "department",
                "research_discipline",
            )
            .order_by(
                "department__name",
                "research_discipline__name",
                "study_mode",
                "id",
            )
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

        study_mode = self.get_study_mode_filter()

        if study_mode is not None:

            queryset = queryset.filter(
                study_mode=study_mode
            )

        return self.get_nested_response(
            queryset,
            PublicAdmissionOfferingSerializer
        )

    # Public document requirements

    @action(
        detail=True,
        methods=["get"],
        url_path="document-requirements",
        url_name="document-requirements",
    )
    def document_requirements(self, request, pk=None):

        # Verify parent admission window visibility

        window = self.get_object()

        queryset = DocumentRequirement.objects.filter(
            admission_window_id=window.pk,
            is_active=True,
        ).order_by(
            "display_order",
            "name",
            "id",
        )

        study_mode = self.get_study_mode_filter()

        if study_mode is not None:

            # Confirm that the selected study mode
            # is offered in this admission window

            mode_available = get_eligible_offerings().filter(
                admission_window_id=window.pk,
                study_mode=study_mode,
            ).exists()

            if not mode_available:

                raise ValidationError({
                    "study_mode": (
                        "This study mode is not offered "
                        "in the selected admission window."
                    )
                })

            # Include common and mode-specific documents

            queryset = queryset.filter(
                applicable_to__in=[
                    DocumentApplicability.ALL,
                    study_mode,
                ]
            )

        return self.get_nested_response(
            queryset,
            PublicDocumentRequirementSerializer
        )