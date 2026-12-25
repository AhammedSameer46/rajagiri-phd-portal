from django.urls import path

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
    TokenBlacklistView,
)

from .views import (
    CurrentUserView,
    ScholarTestView,
    GuideTestView,
    CentralAdminTestView,
    ITAdminTestView,
)


urlpatterns = [

    # Authentication
    path("login/", TokenObtainPairView.as_view(), name="login"),

    path("refresh/", TokenRefreshView.as_view(), name="token_refresh"),

    path("logout/", TokenBlacklistView.as_view(), name="logout"),

    path("me/", CurrentUserView.as_view(), name="current_user"),


    # Role-based permission tests
    path("test/scholar/", ScholarTestView.as_view(), name="test_scholar"),

    path("test/guide/", GuideTestView.as_view(), name="test_guide"),

    path("test/central-admin/", CentralAdminTestView.as_view(), name="test_central_admin"),

    path("test/it-admin/", ITAdminTestView.as_view(), name="test_it_admin"),

]