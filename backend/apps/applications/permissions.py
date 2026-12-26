from rest_framework.permissions import (
    BasePermission,
    SAFE_METHODS,
)

from apps.accounts.roles import (
    CENTRAL_ADMIN,
    get_portal_roles,
)


# Central Administrator admission management permission

class AdmissionManagementPermission(BasePermission):

    message = (
        "You do not have permission to manage admissions."
    )

    allowed_methods = (
        "GET",
        "POST",
        "PUT",
        "PATCH",
        "HEAD",
        "OPTIONS",
    )

    def has_permission(self, request, view):

        # Reject unsupported operations

        if request.method not in self.allowed_methods:
            return False

        # Retrieve active institutional roles

        user_roles = get_portal_roles(
            request.user
        )

        # Only Central Administrators can manage admissions

        return CENTRAL_ADMIN in user_roles

    def has_object_permission(self, request, view, obj):

        return self.has_permission(request, view)


# Public admission discovery permission

class PublicAdmissionPermission(BasePermission):

    message = (
        "Public admission information is read-only."
    )

    def has_permission(self, request, view):

        return request.method in SAFE_METHODS

    def has_object_permission(self, request, view, obj):

        if not self.has_permission(request, view):
            return False

        # Public object checks apply to admission windows

        return (
            obj.is_enabled
            and obj.admission_batch.is_active
            and obj.admission_batch.academic_year.is_active
        )