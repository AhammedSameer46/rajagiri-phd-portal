from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import (
    MaxValueValidator,
    MinValueValidator,
)
from django.db import models
from django.db.models import F, Q
from django.utils import timezone

from apps.academics.models import (
    AdmissionBatch,
    Department,
    ResearchDiscipline,
    StudyMode,
)

# Common fields for admission records

class BaseAdmissionModel(models.Model):

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    class Meta:
        abstract = True


# Admission window status

class AdmissionWindowStatus(models.TextChoices):

    DISABLED = "DISABLED", "Disabled"

    UPCOMING = "UPCOMING", "Upcoming"

    OPEN = "OPEN", "Open"

    CLOSED = "CLOSED", "Closed"


# Admission Window

class AdmissionWindow(BaseAdmissionModel):

    title = models.CharField(
        max_length=200
    )

    admission_batch = models.ForeignKey(
        AdmissionBatch,
        on_delete=models.PROTECT,
        related_name="admission_windows"
    )

    opens_at = models.DateTimeField()

    closes_at = models.DateTimeField()

    instructions = models.TextField(
        blank=True
    )

    admission_notice = models.FileField(
        upload_to="admissions/notices/%Y/%m/",
        max_length=255,
        blank=True
    )

    is_enabled = models.BooleanField(
        default=False
    )

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="created_admission_windows"
    )

    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="updated_admission_windows",
        null=True,
        blank=True
    )

    class Meta:

        ordering = ["-opens_at", "-id"]

        constraints = [
            models.CheckConstraint(
                condition=Q(closes_at__gt=F("opens_at")),
                name="admission_window_valid_dates"
            ),

            models.UniqueConstraint(
                fields=["admission_batch", "title"],
                name="unique_window_title_per_batch"
            )
        ]

    def clean(self):

        super().clean()

        if (
            self.opens_at
            and self.closes_at
            and self.closes_at <= self.opens_at
        ):
            raise ValidationError({
                "closes_at": (
                    "Closing date and time must be "
                    "after opening date and time."
                )
            })

    @property
    def status(self):

        if not self.is_enabled:
            return AdmissionWindowStatus.DISABLED

        if (
            not self.admission_batch.is_active
            or not self.admission_batch.academic_year.is_active
        ):
            return AdmissionWindowStatus.DISABLED

        now = timezone.now()

        if now < self.opens_at:
            return AdmissionWindowStatus.UPCOMING

        if now >= self.closes_at:
            return AdmissionWindowStatus.CLOSED

        return AdmissionWindowStatus.OPEN

    @property
    def is_open(self):

        return self.status == AdmissionWindowStatus.OPEN

    def __str__(self):

        return f"{self.title} - {self.admission_batch}"


# Admission Offering

class AdmissionOffering(BaseAdmissionModel):

    admission_window = models.ForeignKey(
        AdmissionWindow,
        on_delete=models.PROTECT,
        related_name="offerings"
    )

    department = models.ForeignKey(
        Department,
        on_delete=models.PROTECT,
        related_name="admission_offerings"
    )

    research_discipline = models.ForeignKey(
        ResearchDiscipline,
        on_delete=models.PROTECT,
        related_name="admission_offerings"
    )

    study_mode = models.CharField(
        max_length=20,
        choices=StudyMode.choices
    )

    is_active = models.BooleanField(
        default=True
    )

    class Meta:

        ordering = [
            "admission_window_id",
            "department__name",
            "research_discipline__name",
            "study_mode",
            "id"
        ]

        constraints = [
            models.UniqueConstraint(
                fields=[
                    "admission_window",
                    "department",
                    "research_discipline",
                    "study_mode"
                ],
                name="unique_admission_offering"
            ),

            models.CheckConstraint(
                condition=Q(
                    study_mode__in=StudyMode.values
                ),
                name="valid_admission_offering_study_mode"
            )
        ]

    def clean(self):

        super().clean()

        if not self.is_active:
            return

        errors = {}

        # Validate department

        if self.department_id:

            if not Department.objects.filter(
                pk=self.department_id,
                is_active=True
            ).exists():

                errors["department"] = (
                    "Select an existing active department."
                )

        # Validate research discipline

        if self.research_discipline_id:

            if not ResearchDiscipline.objects.filter(
                pk=self.research_discipline_id,
                is_active=True
            ).exists():

                errors["research_discipline"] = (
                    "Select an existing active research discipline."
                )

        # Validate department and discipline relationship

        if (
            self.department_id
            and self.research_discipline_id
            and not errors
        ):

            valid_relationship = (
                ResearchDiscipline.objects.filter(
                    pk=self.research_discipline_id,
                    departments__pk=self.department_id
                ).exists()
            )

            if not valid_relationship:

                errors["research_discipline"] = (
                    "The selected research discipline does "
                    "not belong to the selected department."
                )

        if errors:
            raise ValidationError(errors)

    @property
    def is_available(self):

        return (
            self.is_active
            and self.admission_window.is_open
            and self.department.is_active
            and self.research_discipline.is_active
            and self.research_discipline.departments.filter(
                pk=self.department_id
            ).exists()
        )

    def __str__(self):

        return (
            f"{self.admission_window} - "
            f"{self.department} - "
            f"{self.research_discipline} - "
            f"{self.get_study_mode_display()}"
        )


# Document requirement applicability

class DocumentApplicability(models.TextChoices):

    ALL = "ALL", "All applicants"

    FULL_TIME = StudyMode.FULL_TIME.value, "Full-time"

    PART_TIME = StudyMode.PART_TIME.value, "Part-time"


# Document Requirement

class DocumentRequirement(BaseAdmissionModel):

    admission_window = models.ForeignKey(
        AdmissionWindow,
        on_delete=models.PROTECT,
        related_name="document_requirements"
    )

    name = models.CharField(
        max_length=150
    )

    description = models.TextField(
        blank=True
    )

    is_required = models.BooleanField(
        default=True
    )

    applicable_to = models.CharField(
        max_length=20,
        choices=DocumentApplicability.choices,
        default=DocumentApplicability.ALL
    )

    allow_pdf = models.BooleanField(
        default=True
    )

    allow_jpg = models.BooleanField(
        default=False
    )

    allow_png = models.BooleanField(
        default=False
    )

    max_size_mb = models.PositiveSmallIntegerField(
        default=5,
        validators=[
            MinValueValidator(1),
            MaxValueValidator(20)
        ]
    )

    display_order = models.PositiveSmallIntegerField(
        default=0
    )

    is_active = models.BooleanField(
        default=True
    )

    class Meta:

        ordering = [
            "admission_window_id",
            "display_order",
            "name",
            "id"
        ]

        constraints = [
            models.UniqueConstraint(
                fields=[
                    "admission_window",
                    "name"
                ],
                name="unique_document_per_window"
            ),

            models.CheckConstraint(
                condition=Q(
                    applicable_to__in=DocumentApplicability.values
                ),
                name="valid_document_applicability"
            ),

            models.CheckConstraint(
                condition=(
                    Q(allow_pdf=True)
                    | Q(allow_jpg=True)
                    | Q(allow_png=True)
                ),
                name="document_has_allowed_format"
            ),

            models.CheckConstraint(
                condition=(
                    Q(max_size_mb__gte=1)
                    & Q(max_size_mb__lte=20)
                ),
                name="valid_document_max_size"
            )
        ]

    def clean(self):

        super().clean()

        errors = {}

        # At least one file format must be allowed

        if not (
            self.allow_pdf
            or self.allow_jpg
            or self.allow_png
        ):
            errors["allow_pdf"] = (
                "At least one file format must be allowed."
            )

        # Validate document name

        if isinstance(self.name, str):

            self.name = self.name.strip()

            if not self.name:
                errors["name"] = (
                    "Document name cannot be empty."
                )

        if errors:
            raise ValidationError(errors)

    @property
    def allowed_extensions(self):

        extensions = []

        if self.allow_pdf:
            extensions.append("pdf")

        if self.allow_jpg:
            extensions.extend(["jpg", "jpeg"])

        if self.allow_png:
            extensions.append("png")

        return extensions

    @property
    def max_size_bytes(self):

        return self.max_size_mb * 1024 * 1024

    def applies_to_study_mode(self, study_mode):

        if not self.is_active:
            return False

        if study_mode not in StudyMode.values:
            return False

        return (
            self.applicable_to == DocumentApplicability.ALL
            or self.applicable_to == study_mode
        )

    def __str__(self):

        return (
            f"{self.name} - "
            f"{self.admission_window.title}"
        )
