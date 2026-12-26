from rest_framework import serializers

from .models import (
    AdmissionWindow,
    AdmissionOffering,
    DocumentRequirement,
)


# Public Admission Window Serializer

class PublicAdmissionWindowSerializer(
    serializers.ModelSerializer
):

    admission_batch_name = serializers.CharField(
        source="admission_batch.name",
        read_only=True
    )

    academic_year_name = serializers.CharField(
        source="admission_batch.academic_year.name",
        read_only=True
    )

    status = serializers.CharField(
        read_only=True
    )

    is_open = serializers.BooleanField(
        read_only=True
    )

    has_admission_notice = serializers.SerializerMethodField()

    class Meta:

        model = AdmissionWindow

        fields = (
            "id",
            "title",
            "admission_batch_name",
            "academic_year_name",
            "opens_at",
            "closes_at",
            "instructions",
            "status",
            "is_open",
            "has_admission_notice",
        )

        read_only_fields = fields

    def get_has_admission_notice(self, obj):

        return bool(obj.admission_notice)


# Public Admission Offering Serializer

class PublicAdmissionOfferingSerializer(
    serializers.ModelSerializer
):

    department_name = serializers.CharField(
        source="department.name",
        read_only=True
    )

    department_code = serializers.CharField(
        source="department.code",
        read_only=True
    )

    research_discipline_name = serializers.CharField(
        source="research_discipline.name",
        read_only=True
    )

    research_discipline_code = serializers.CharField(
        source="research_discipline.code",
        read_only=True
    )

    study_mode_display = serializers.CharField(
        source="get_study_mode_display",
        read_only=True
    )

    is_available = serializers.BooleanField(
        read_only=True
    )

    class Meta:

        model = AdmissionOffering

        fields = (
            "id",
            "department",
            "department_name",
            "department_code",
            "research_discipline",
            "research_discipline_name",
            "research_discipline_code",
            "study_mode",
            "study_mode_display",
            "is_available",
        )

        read_only_fields = fields


# Public Document Requirement Serializer

class PublicDocumentRequirementSerializer(
    serializers.ModelSerializer
):

    applicable_to_display = serializers.CharField(
        source="get_applicable_to_display",
        read_only=True
    )

    allowed_extensions = serializers.ListField(
        child=serializers.CharField(),
        read_only=True
    )

    max_size_bytes = serializers.IntegerField(
        read_only=True
    )

    class Meta:

        model = DocumentRequirement

        fields = (
            "id",
            "name",
            "description",
            "is_required",
            "applicable_to",
            "applicable_to_display",
            "allowed_extensions",
            "max_size_mb",
            "max_size_bytes",
            "display_order",
        )

        read_only_fields = fields