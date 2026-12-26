from django.contrib import admin
from django.utils.html import format_html

from .models import (
    AdmissionWindow,
    AdmissionWindowStatus,
    AdmissionOffering,
    DocumentRequirement,
)


# Common read-only administration configuration

class ReadOnlyAdmissionAdmin(admin.ModelAdmin):

    actions = None

    list_per_page = 25

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


# Admission Window Administration

@admin.register(AdmissionWindow)
class AdmissionWindowAdmin(ReadOnlyAdmissionAdmin):

    list_display = (
        "id",
        "title",
        "admission_batch",
        "opens_at",
        "closes_at",
        "is_enabled",
        "window_status",
        "created_by",
    )

    list_display_links = (
        "id",
        "title",
    )

    search_fields = (
        "title",
        "admission_batch__name",
        "admission_batch__academic_year__name",
        "created_by__username",
    )

    list_filter = (
        "is_enabled",
        "admission_batch__academic_year",
        "admission_batch",
    )

    list_select_related = (
        "admission_batch",
        "admission_batch__academic_year",
        "created_by",
        "updated_by",
    )

    ordering = (
        "-opens_at",
        "-id",
    )

    readonly_fields = (
        "window_status",
        "created_at",
        "updated_at",
    )

    fieldsets = (
        (
            "Admission Information",
            {
                "fields": (
                    "title",
                    "admission_batch",
                    "instructions",
                    "admission_notice",
                )
            },
        ),
        (
            "Admission Schedule",
            {
                "fields": (
                    "opens_at",
                    "closes_at",
                    "is_enabled",
                    "window_status",
                )
            },
        ),
        (
            "Audit Information",
            {
                "fields": (
                    "created_by",
                    "updated_by",
                    "created_at",
                    "updated_at",
                )
            },
        ),
    )

    @admin.display(description="Status")
    def window_status(self, obj):

        colors = {
            AdmissionWindowStatus.OPEN: "#16a34a",
            AdmissionWindowStatus.UPCOMING: "#d97706",
            AdmissionWindowStatus.CLOSED: "#dc2626",
            AdmissionWindowStatus.DISABLED: "#6b7280",
        }

        status = obj.status

        return format_html(
            '<strong style="color: {};">{}</strong>',
            colors.get(status, "#6b7280"),
            status.label,
        )


# Admission Offering Administration

@admin.register(AdmissionOffering)
class AdmissionOfferingAdmin(ReadOnlyAdmissionAdmin):

    list_display = (
        "id",
        "admission_window",
        "department",
        "research_discipline",
        "study_mode",
        "is_active",
        "created_at",
    )

    list_display_links = (
        "id",
        "admission_window",
    )

    search_fields = (
        "admission_window__title",
        "department__name",
        "department__code",
        "research_discipline__name",
        "research_discipline__code",
    )

    list_filter = (
        "is_active",
        "study_mode",
        "department",
        "research_discipline",
        "admission_window",
    )

    list_select_related = (
        "admission_window",
        "admission_window__admission_batch",
        "admission_window__admission_batch__academic_year",
        "department",
        "research_discipline",
    )

    ordering = (
        "admission_window_id",
        "department__name",
        "research_discipline__name",
        "study_mode",
        "id",
    )

    readonly_fields = (
        "availability",
        "created_at",
        "updated_at",
    )

    fieldsets = (
        (
            "Admission Offering",
            {
                "fields": (
                    "admission_window",
                    "department",
                    "research_discipline",
                    "study_mode",
                )
            },
        ),
        (
            "Availability",
            {
                "fields": (
                    "is_active",
                    "availability",
                )
            },
        ),
        (
            "Audit Information",
            {
                "fields": (
                    "created_at",
                    "updated_at",
                )
            },
        ),
    )

    @admin.display(
        boolean=True,
        description="Currently available"
    )
    def availability(self, obj):
        return obj.is_available


# Document Requirement Administration

@admin.register(DocumentRequirement)
class DocumentRequirementAdmin(ReadOnlyAdmissionAdmin):

    list_display = (
        "id",
        "name",
        "admission_window",
        "is_required",
        "applicable_to",
        "allowed_formats",
        "maximum_file_size",
        "display_order",
        "is_active",
    )

    list_display_links = (
        "id",
        "name",
    )

    search_fields = (
        "name",
        "description",
        "admission_window__title",
        "admission_window__admission_batch__name",
    )

    list_filter = (
        "is_active",
        "is_required",
        "applicable_to",
        "admission_window",
        "allow_pdf",
        "allow_jpg",
        "allow_png",
    )

    list_select_related = (
        "admission_window",
        "admission_window__admission_batch",
        "admission_window__admission_batch__academic_year",
    )

    ordering = (
        "admission_window_id",
        "display_order",
        "name",
        "id",
    )

    readonly_fields = (
        "allowed_formats",
        "maximum_file_size",
        "created_at",
        "updated_at",
    )

    fieldsets = (
        (
            "Document Information",
            {
                "fields": (
                    "admission_window",
                    "name",
                    "description",
                    "is_required",
                    "applicable_to",
                )
            },
        ),
        (
            "File Restrictions",
            {
                "fields": (
                    "allow_pdf",
                    "allow_jpg",
                    "allow_png",
                    "allowed_formats",
                    "maximum_file_size",
                )
            },
        ),
        (
            "Display Settings",
            {
                "fields": (
                    "display_order",
                    "is_active",
                )
            },
        ),
        (
            "Audit Information",
            {
                "fields": (
                    "created_at",
                    "updated_at",
                )
            },
        ),
    )

    @admin.display(description="Allowed formats")
    def allowed_formats(self, obj):

        return ", ".join(
            extension.upper()
            for extension in obj.allowed_extensions
        )

    @admin.display(
        description="Maximum file size",
        ordering="max_size_mb"
    )
    def maximum_file_size(self, obj):

        return f"{obj.max_size_mb} MB"