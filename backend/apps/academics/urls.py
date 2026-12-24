from django.urls import path, include

from rest_framework.routers import DefaultRouter

from .views import (
    DepartmentViewSet,
    ResearchDisciplineViewSet,
    AcademicYearViewSet,
    AdmissionBatchViewSet,
    RegulationViewSet,
    StudyModeView,
)


router = DefaultRouter()


# Department routes
router.register(
    "departments",
    DepartmentViewSet,
    basename="department"
)


# Research Discipline routes
router.register(
    "disciplines",
    ResearchDisciplineViewSet,
    basename="discipline"
)


# Academic Year routes
router.register(
    "academic-years",
    AcademicYearViewSet,
    basename="academic-year"
)


# Admission Batch routes
router.register(
    "admission-batches",
    AdmissionBatchViewSet,
    basename="admission-batch"
)


# Regulation routes
router.register(
    "regulations",
    RegulationViewSet,
    basename="regulation"
)


urlpatterns = [

    path("", include(router.urls)),

    path(
        "study-modes/",
        StudyModeView.as_view(),
        name="study-modes"
    ),

]