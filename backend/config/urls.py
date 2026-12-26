from django.contrib import admin
from django.urls import include, path


urlpatterns = [

    # Django Administration

    path(
        "admin/",
        admin.site.urls
    ),

    # Authentication and User Management

    path(
        "api/auth/",
        include("apps.accounts.urls")
    ),

    # Academic Master Data

    path(
        "api/academics/",
        include("apps.academics.urls")
    ),

    # Admissions and Application Management

    path(
        "api/admissions/",
        include("apps.applications.urls")
    ),

]
