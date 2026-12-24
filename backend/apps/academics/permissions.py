from rest_framework.permissions import (
    BasePermission,
    SAFE_METHODS,
)

from apps.accounts.roles import (
    CENTRAL_ADMIN,
    get_portal_roles,
)


class AcademicMasterPermission(BasePermission):

    message = (
        "You do not have permission to perform "
        "this academic operation."
    )

    def has_permission(self, request, view):

        user_roles = get_portal_roles(request.user)

        # Deny users without active portal roles
        if not user_roles:
            return False

        # Allow authenticated portal users to read
        if request.method in SAFE_METHODS:
            return True

        # Restrict creation and modification
        # to the Central Administrator
        if request.method in ("POST", "PUT", "PATCH"):
            return CENTRAL_ADMIN in user_roles

        # Deny permanent deletion and other methods
        return False

    def has_object_permission(self, request, view, obj):

        if not self.has_permission(request, view):
            return False

        user_roles = get_portal_roles(request.user)

        # Central Administrator can access
        # active and inactive records
        if CENTRAL_ADMIN in user_roles:
            return True

        # Other roles can only read active records
        return (
            request.method in SAFE_METHODS
            and obj.is_active
        )