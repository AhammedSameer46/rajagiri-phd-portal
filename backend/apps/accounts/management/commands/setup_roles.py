from django.core.management.base import BaseCommand, CommandError
from django.contrib.auth.models import Group
from django.db import transaction

from apps.accounts.roles import PORTAL_ROLES, CENTRAL_ADMIN


class Command(BaseCommand):
    help = "Configure the active roles for the PhD Portal"

    def add_arguments(self, parser):
        parser.add_argument(
            "--apply",
            action="store_true",
            help="Apply role changes to the database"
        )

    @transaction.atomic
    def handle(self, *args, **options):

        apply_changes = options["apply"]

        old_admin = Group.objects.filter(
            name="Centre Administrator"
        ).first()

        new_admin = Group.objects.filter(
            name=CENTRAL_ADMIN
        ).first()

        if not apply_changes:
            self.stdout.write(
                self.style.WARNING("PREVIEW MODE - No database changes")
            )

        # Prevent duplicate administrator groups
        if old_admin and new_admin:
            raise CommandError(
                "Both administrator groups exist. "
                "Review them before continuing."
            )

        # Rename the existing administrator group
        if old_admin:
            self.stdout.write(
                f"Rename: {old_admin.name} -> {CENTRAL_ADMIN}"
            )

            if apply_changes:
                old_admin.name = CENTRAL_ADMIN
                old_admin.save(update_fields=["name"])

        # Create missing portal roles
        for role in PORTAL_ROLES:

            if role == CENTRAL_ADMIN and old_admin:
                continue

            if Group.objects.filter(name=role).exists():
                self.stdout.write(f"Already exists: {role}")

            else:
                self.stdout.write(f"Create: {role}")

                if apply_changes:
                    Group.objects.create(name=role)

        # Review retired groups
        retired_roles = [
            "Applicant",
            "Department Coordinator",
            "Authorised Approver",
        ]

        for role in retired_roles:

            group = Group.objects.filter(name=role).first()

            if group:
                self.stdout.write(
                    self.style.WARNING(
                        f"Retired role: {role} | "
                        f"Assigned users: {group.user_set.count()}"
                    )
                )

        if apply_changes:
            self.stdout.write(
                self.style.SUCCESS("Role setup completed!")
            )
        else:
            self.stdout.write(
                self.style.SUCCESS("Preview completed!")
            )