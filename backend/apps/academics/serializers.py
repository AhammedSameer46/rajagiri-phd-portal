from rest_framework import serializers

from .models import (
    Department,
    ResearchDiscipline,
    AcademicYear,
    AdmissionBatch,
    Regulation,
)


# Common read-only fields

READ_ONLY_FIELDS = (
    "id",
    "created_at",
    "updated_at",
)


# Department Serializer

class DepartmentSerializer(serializers.ModelSerializer):

    class Meta:
        model = Department

        fields = [
            "id",
            "code",
            "name",
            "is_active",
            "created_at",
            "updated_at",
        ]

        read_only_fields = READ_ONLY_FIELDS


# Research Discipline Serializer

class ResearchDisciplineSerializer(
    serializers.ModelSerializer
):

    departments = serializers.PrimaryKeyRelatedField(
        queryset=Department.objects.all(),
        many=True,
        allow_empty=False
    )

    class Meta:
        model = ResearchDiscipline

        fields = [
            "id",
            "code",
            "name",
            "departments",
            "is_active",
            "created_at",
            "updated_at",
        ]

        read_only_fields = READ_ONLY_FIELDS

    def validate_departments(self, value):

        department_ids = [
            department.id for department in value
        ]

        if len(department_ids) != len(set(department_ids)):
            raise serializers.ValidationError(
                "Duplicate departments are not allowed."
            )

        existing_ids = set()

        if self.instance:
            existing_ids = set(
                self.instance.departments.values_list(
                    "id", flat=True
                )
            )

        for department in value:

            if (
                not department.is_active
                and department.id not in existing_ids
            ):
                raise serializers.ValidationError(
                    "Cannot assign an inactive department."
                )

        return value


# Academic Year Serializer

class AcademicYearSerializer(serializers.ModelSerializer):

    class Meta:
        model = AcademicYear

        fields = [
            "id",
            "name",
            "start_date",
            "end_date",
            "is_active",
            "created_at",
            "updated_at",
        ]

        read_only_fields = READ_ONLY_FIELDS

    def validate(self, attrs):

        start_date = attrs.get(
            "start_date",
            getattr(self.instance, "start_date", None)
        )

        end_date = attrs.get(
            "end_date",
            getattr(self.instance, "end_date", None)
        )

        if (
            start_date
            and end_date
            and end_date <= start_date
        ):
            raise serializers.ValidationError({
                "end_date":
                    "End date must be after the start date."
            })

        return attrs


# Admission Batch Serializer

class AdmissionBatchSerializer(serializers.ModelSerializer):

    academic_year_name = serializers.CharField(
        source="academic_year.name",
        read_only=True
    )

    class Meta:
        model = AdmissionBatch

        fields = [
            "id",
            "name",
            "academic_year",
            "academic_year_name",
            "admission_date",
            "is_active",
            "created_at",
            "updated_at",
        ]

        read_only_fields = READ_ONLY_FIELDS

    def validate_academic_year(self, value):

        existing_year_id = getattr(
            self.instance,
            "academic_year_id",
            None
        )

        if (
            not value.is_active
            and value.id != existing_year_id
        ):
            raise serializers.ValidationError(
                "Cannot assign an inactive academic year."
            )

        return value


# Regulation Serializer

class RegulationSerializer(serializers.ModelSerializer):

    class Meta:
        model = Regulation

        fields = [
            "id",
            "code",
            "name",
            "effective_from",
            "effective_to",
            "description",
            "is_active",
            "created_at",
            "updated_at",
        ]

        read_only_fields = READ_ONLY_FIELDS

    def validate(self, attrs):

        effective_from = attrs.get(
            "effective_from",
            getattr(self.instance, "effective_from", None)
        )

        effective_to = attrs.get(
            "effective_to",
            getattr(self.instance, "effective_to", None)
        )

        if (
            effective_from
            and effective_to
            and effective_to < effective_from
        ):
            raise serializers.ValidationError({
                "effective_to":
                    "End date cannot precede the effective date."
            })

        return attrs