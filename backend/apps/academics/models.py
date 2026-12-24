from django.db import models
from django.db.models import F, Q


# Common fields for academic master records

class BaseAcademicModel(models.Model):

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


# Department

class Department(BaseAcademicModel):

    code = models.CharField(
        max_length=20,
        unique=True
    )

    name = models.CharField(
        max_length=150,
        unique=True
    )

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


# Research Discipline

class ResearchDiscipline(BaseAcademicModel):

    code = models.CharField(
        max_length=20,
        unique=True
    )

    name = models.CharField(
        max_length=150,
        unique=True
    )

    departments = models.ManyToManyField(
        Department,
        related_name="research_disciplines"
    )

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


# Academic Year

class AcademicYear(BaseAcademicModel):

    name = models.CharField(
        max_length=20,
        unique=True
    )

    start_date = models.DateField()

    end_date = models.DateField()

    class Meta:

        ordering = ["-start_date"]

        constraints = [
            models.CheckConstraint(
                condition=Q(end_date__gt=F("start_date")),
                name="academic_year_valid_dates"
            )
        ]

    def __str__(self):
        return self.name


# Admission Batch

class AdmissionBatch(BaseAcademicModel):

    academic_year = models.ForeignKey(
        AcademicYear,
        on_delete=models.PROTECT,
        related_name="admission_batches"
    )

    name = models.CharField(
        max_length=100
    )

    admission_date = models.DateField(
        null=True,
        blank=True
    )

    class Meta:

        ordering = ["-academic_year__start_date", "name"]

        constraints = [
            models.UniqueConstraint(
                fields=["academic_year", "name"],
                name="unique_batch_per_academic_year"
            )
        ]

    def __str__(self):
        return f"{self.name} - {self.academic_year}"


# PhD Regulation

class Regulation(BaseAcademicModel):

    code = models.CharField(
        max_length=30,
        unique=True
    )

    name = models.CharField(
        max_length=200
    )

    effective_from = models.DateField()

    effective_to = models.DateField(
        null=True,
        blank=True
    )

    description = models.TextField(
        blank=True
    )

    class Meta:

        ordering = ["-effective_from"]

        constraints = [
            models.CheckConstraint(
                condition=(
                    Q(effective_to__isnull=True) |
                    Q(effective_to__gte=F("effective_from"))
                ),
                name="regulation_valid_dates"
            )
        ]

    def __str__(self):
        return self.name


# Study Mode

class StudyMode(models.TextChoices):

    FULL_TIME = "FULL_TIME", "Full-time"

    PART_TIME = "PART_TIME", "Part-time"