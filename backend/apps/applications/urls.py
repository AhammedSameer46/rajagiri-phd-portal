from django.urls import include, path

from rest_framework.routers import SimpleRouter

from .views import (
    AdmissionWindowViewSet,
    AdmissionOfferingViewSet,
    DocumentRequirementViewSet,
)

from .public_views import (
    PublicAdmissionWindowViewSet,
)


# Administrative admission management routes

management_router = SimpleRouter()

management_router.register(
    r"windows",
    AdmissionWindowViewSet,
    basename="admission-window-management"
)

management_router.register(
    r"offerings",
    AdmissionOfferingViewSet,
    basename="admission-offering-management"
)

management_router.register(
    r"document-requirements",
    DocumentRequirementViewSet,
    basename="document-requirement-management"
)


# Public admission discovery routes

public_router = SimpleRouter()

public_router.register(
    r"windows",
    PublicAdmissionWindowViewSet,
    basename="public-admission-window"
)


# Admission API URL configuration

urlpatterns = [

    # Central Administrator endpoints

    path(
        "manage/",
        include(management_router.urls)
    ),

    # Public admission endpoints

    path(
        "",
        include(public_router.urls)
    ),

]