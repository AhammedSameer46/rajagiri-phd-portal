# Portal user roles

CENTRAL_ADMIN = "Central Administrator"
IT_ADMIN = "IT Administrator"
RESEARCH_GUIDE = "Research Guide"
SCHOLAR = "Scholar"


# All active portal roles

PORTAL_ROLES = (
    CENTRAL_ADMIN,
    IT_ADMIN,
    RESEARCH_GUIDE,
    SCHOLAR,
)


# Retrieve active portal roles assigned to a user

def get_portal_roles(user):

    if not user.is_authenticated or not user.is_active:
        return []

    assigned_roles = set(
        user.groups.values_list("name", flat=True)
    )

    return [
        role for role in PORTAL_ROLES
        if role in assigned_roles
    ]