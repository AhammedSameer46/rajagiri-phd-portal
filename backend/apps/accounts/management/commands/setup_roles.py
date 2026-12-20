from django.core.management.base import BaseCommand
from django.contrib.auth.models import Group


class Command(BaseCommand):
    help = "Create default roles for the PhD Portal"

    def handle(self, *args, **kwargs):

        roles = [
            "Applicant",
            "Scholar",
            "Research Guide",
            "Centre Administrator",
            "Department Coordinator",
            "Authorised Approver",
            "IT Administrator",
        ]

        for role in roles:

            group, created = Group.objects.get_or_create(
                name=role
            )

            if created:
                self.stdout.write(
                    self.style.SUCCESS(f"Created: {role}")
                )
            else:
                self.stdout.write(f"Already exists: {role}")

        self.stdout.write(
            self.style.SUCCESS("Role setup completed!")
        )