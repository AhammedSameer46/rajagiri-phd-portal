from copy import copy
from pathlib import Path

from django.core.exceptions import ValidationError as DjangoValidationError
from django.db.models import F

from rest_framework import serializers

from .models import (
    AdmissionWindow,
    AdmissionOffering,
    DocumentRequirement,
)


# Common read-only fields

READ_ONLY_FIELDS = (
    "id",
    "created_at",
    "updated_at",
)


# Common model validation

def validate_model_rules(model_class, instance, attrs):

    # Preserve existing values during partial updates

    if instance is not None:
        candidate = copy(instance)
    else:
        candidate = model_class()

    for field, value in attrs.items():
        setattr(candidate, field, value)

    try:
        candidate.clean()

    except DjangoValidationError as exc:

        if hasattr(exc, "message_dict"):
            raise serializers.ValidationError(
                exc.message_dict
            ) from exc

        raise serializers.ValidationError(
            exc.messages
        ) from exc


# Admission Window Serializer

class AdmissionWindowSerializer(serializers.ModelSerializer):

    # Accept file uploads without exposing storage URLs

    admission_notice = serializers.FileField(
        write_only=True,
        required=False,
        allow_empty_file=False,
    )

    has_admission_notice = serializers.SerializerMethodField()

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

    created_by_username = serializers.CharField(
        source="created_by.username",
        read_only=True
    )

    updated_by_username = serializers.CharField(
        source="updated_by.username",
        read_only=True,
        allow_null=True
    )

    class Meta:

        model = AdmissionWindow

        fields = [
            "id",
            "title",
            "admission_batch",
            "admission_batch_name",
            "academic_year_name",
            "opens_at",
            "closes_at",
            "instructions",
            "admission_notice",
            "has_admission_notice",
            "is_enabled",
            "status",
            "is_open",
            "created_by",
            "created_by_username",
            "updated_by",
            "updated_by_username",
            "created_at",
            "updated_at",
        ]

        read_only_fields = READ_ONLY_FIELDS + (
            "created_by",
            "updated_by",
        )

    # Check whether an admission notice is assigned

    def get_has_admission_notice(self, obj):

        return bool(obj.admission_notice)

    # Validate admission window title

    def validate_title(self, value):

        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Admission window title cannot be empty."
            )

        return value

    # Validate admission batch

    def validate_admission_batch(self, value):

        existing_batch_id = getattr(
            self.instance,
            "admission_batch_id",
            None
        )

        if value.id != existing_batch_id:

            if not value.is_active:
                raise serializers.ValidationError(
                    "Cannot assign an inactive admission batch."
                )

            if not value.academic_year.is_active:
                raise serializers.ValidationError(
                    "Cannot assign a batch belonging to "
                    "an inactive academic year."
                )

        return value

    # Validate admission notice PDF

    def validate_admission_notice(self, value):

        if not value:
            return value

        extension = Path(value.name).suffix.lower()

        # Only PDF admission notices are allowed

        if extension != ".pdf":
            raise serializers.ValidationError(
                "Only PDF admission notices are allowed."
            )

        # Maximum admission notice size of 10 MB

        maximum_size = 10 * 1024 * 1024

        if value.size > maximum_size:
            raise serializers.ValidationError(
                "Admission notice cannot exceed 10 MB."
            )

        # Verify PDF file signature

        try:

            value.seek(0)

            header = value.read(5)

            if header != b"%PDF-":
                raise serializers.ValidationError(
                    "The uploaded file does not have "
                    "a valid PDF signature."
                )

        finally:

            # Reset the file pointer before storage

            value.seek(0)

        return value

    # Validate admission window business rules

    def validate(self, attrs):

        # Validate opening and closing dates

        validate_model_rules(
            AdmissionWindow,
            self.instance,
            attrs
        )

        admission_batch = attrs.get(
            "admission_batch",
            getattr(self.instance, "admission_batch", None)
        )

        is_enabled = attrs.get(
            "is_enabled",
            getattr(self.instance, "is_enabled", False)
        )

        # Validate publication requirements

        if is_enabled:

            if not admission_batch:
                raise serializers.ValidationError({
                    "admission_batch":
                        "An admission batch is required."
                })

            if not admission_batch.is_active:
                raise serializers.ValidationError({
                    "admission_batch":
                        "Cannot enable admissions for "
                        "an inactive batch."
                })

            if not admission_batch.academic_year.is_active:
                raise serializers.ValidationError({
                    "admission_batch":
                        "Cannot enable admissions for "
                        "an inactive academic year."
                })

            # A new window must first be saved as disabled

            if self.instance is None:

                raise serializers.ValidationError({
                    "is_enabled":
                        "Create the admission window as disabled "
                        "and configure eligible offerings first."
                })

            # Verify at least one eligible offering

            eligible_offerings = (
                self.instance.offerings.filter(
                    is_active=True,
                    department__is_active=True,
                    research_discipline__is_active=True,
                    research_discipline__departments__id=F(
                        "department_id"
                    )
                )
            )

            if not eligible_offerings.exists():

                raise serializers.ValidationError({
                    "is_enabled":
                        "At least one eligible admission offering "
                        "is required before enabling this window."
                })

        return attrs


# Admission Offering Serializer

class AdmissionOfferingSerializer(serializers.ModelSerializer):

    admission_window_title = serializers.CharField(
        source="admission_window.title",
        read_only=True
    )

    department_name = serializers.CharField(
        source="department.name",
        read_only=True
    )

    research_discipline_name = serializers.CharField(
        source="research_discipline.name",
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

        fields = [
            "id",
            "admission_window",
            "admission_window_title",
            "department",
            "department_name",
            "research_discipline",
            "research_discipline_name",
            "study_mode",
            "study_mode_display",
            "is_active",
            "is_available",
            "created_at",
            "updated_at",
        ]

        read_only_fields = READ_ONLY_FIELDS

    def validate(self, attrs):

        # Validate department and discipline relationship

        validate_model_rules(
            AdmissionOffering,
            self.instance,
            attrs
        )

        is_active = attrs.get(
            "is_active",
            getattr(self.instance, "is_active", True)
        )

        admission_window = attrs.get(
            "admission_window",
            getattr(self.instance, "admission_window", None)
        )

        # Validate parent academic records

        if is_active and admission_window:

            batch = admission_window.admission_batch

            if not batch.is_active:

                raise serializers.ValidationError({
                    "admission_window":
                        "Cannot activate an offering for "
                        "an inactive admission batch."
                })

            if not batch.academic_year.is_active:

                raise serializers.ValidationError({
                    "admission_window":
                        "Cannot activate an offering for "
                        "an inactive academic year."
                })

        # Protect published windows from losing their
        # last eligible offering through this update

        if self.instance:

            current_window = self.instance.admission_window

            moving_window = (
                admission_window is not None
                and admission_window.pk != current_window.pk
            )

            if (
                current_window.is_enabled
                and self.instance.is_active
                and (not is_active or moving_window)
            ):

                remaining_offerings = (
                    current_window.offerings.exclude(
                        pk=self.instance.pk
                    ).filter(
                        is_active=True,
                        department__is_active=True,
                        research_discipline__is_active=True,
                        research_discipline__departments__id=F(
                            "department_id"
                        )
                    )
                )

                if not remaining_offerings.exists():

                    raise serializers.ValidationError({
                        "is_active":
                            "Cannot remove the last eligible "
                            "offering from an enabled window. "
                            "Disable the admission window first."
                    })

        return attrs


# Document Requirement Serializer

class DocumentRequirementSerializer(
    serializers.ModelSerializer
):

    admission_window_title = serializers.CharField(
        source="admission_window.title",
        read_only=True
    )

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

        fields = [
            "id",
            "admission_window",
            "admission_window_title",
            "name",
            "description",
            "is_required",
            "applicable_to",
            "applicable_to_display",
            "allow_pdf",
            "allow_jpg",
            "allow_png",
            "allowed_extensions",
            "max_size_mb",
            "max_size_bytes",
            "display_order",
            "is_active",
            "created_at",
            "updated_at",
        ]

        read_only_fields = READ_ONLY_FIELDS

    # Validate document name

    def validate_name(self, value):

        value = value.strip()

        if not value:

            raise serializers.ValidationError(
                "Document name cannot be empty."
            )

        return value

    # Validate document requirement business rules

    def validate(self, attrs):

        validate_model_rules(
            DocumentRequirement,
            self.instance,
            attrs
        )

        return attrs