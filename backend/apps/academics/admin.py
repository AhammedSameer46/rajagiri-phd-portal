from django.contrib import admin

from .models import (
    Department,
    ResearchDiscipline,
    AcademicYear,
    AdmissionBatch,
    Regulation,
)


# Common academic administration configuration

class BaseAcademicAdmin(admin.ModelAdmin):

    list_per_page = 25

    list_filter = ("is_active",)

    readonly_fields = (
        "created_at",
        "updated_at",
    )

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


# Department administration

@admin.register(Department)
class DepartmentAdmin(BaseAcademicAdmin):

    list_display = (
        "id",
        "code",
        "name",
        "is_active",
        "created_at",
    )

    search_fields = (
        "code",
        "name",
    )

    ordering = ("name",)


# Research Discipline administration

@admin.register(ResearchDiscipline)
class ResearchDisciplineAdmin(BaseAcademicAdmin):

    list_display = (
        "id",
        "code",
        "name",
        "display_departments",
        "is_active",
    )

    search_fields = (
        "code",
        "name",
        "departments__name",
    )

    list_filter = (
        "is_active",
        "departments",
    )

    ordering = ("name",)

    def get_queryset(self, request):
        return super().get_queryset(
            request
        ).prefetch_related("departments")

    @admin.display(description="Departments")
    def display_departments(self, obj):
        return ", ".join(
            department.name
            for department in obj.departments.all()
        )


# Academic Year administration

@admin.register(AcademicYear)
class AcademicYearAdmin(BaseAcademicAdmin):

    list_display = (
        "id",
        "name",
        "start_date",
        "end_date",
        "is_active",
    )

    search_fields = ("name",)

    ordering = ("-start_date",)


# Admission Batch administration

@admin.register(AdmissionBatch)
class AdmissionBatchAdmin(BaseAcademicAdmin):

    list_display = (
        "id",
        "name",
        "academic_year",
        "admission_date",
        "is_active",
    )

    search_fields = (
        "name",
        "academic_year__name",
    )

    list_filter = (
        "is_active",
        "academic_year",
    )

    list_select_related = ("academic_year",)


# Regulation administration

@admin.register(Regulation)
class RegulationAdmin(BaseAcademicAdmin):

    list_display = (
        "id",
        "code",
        "name",
        "effective_from",
        "effective_to",
        "is_active",
    )

    search_fields = (
        "code",
        "name",
    )

    ordering = ("-effective_from",)