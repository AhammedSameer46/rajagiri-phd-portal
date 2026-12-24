from django.contrib import admin
from django.urls import path, include


urlpatterns = [

    # Django Administration
    path("admin/", admin.site.urls),

    # Authentication and User Management
    path("api/auth/", include("apps.accounts.urls")),

    # Academic Master Data
    path("api/academics/", include("apps.academics.urls")),

]