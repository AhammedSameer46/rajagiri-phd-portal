from rest_framework.permissions import BasePermission

from .roles import get_portal_roles


class HasPortalRole(BasePermission):

    message = "You do not have the required role."

    def has_permission(self, request, view):

        required_roles = getattr(
            view,
            "required_roles",
            ()
        )

        if not isinstance(
            required_roles,
            (tuple, list, set, frozenset)
        ):
            return False

        if not required_roles:
            return False

        user_roles = get_portal_roles(request.user)

        return any(
            role in required_roles
            for role in user_roles
        )