from datetime import date, timedelta
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.utils import timezone

from rest_framework import status
from rest_framework.test import APITestCase

from django.core.files.base import ContentFile
from django.core.files.uploadedfile import SimpleUploadedFile

from rest_framework_simplejwt.tokens import AccessToken

from apps.accounts.roles import (
    CENTRAL_ADMIN,
    IT_ADMIN,
    RESEARCH_GUIDE,
    SCHOLAR,
)

from apps.academics.models import (
    AcademicYear,
    AdmissionBatch,
    Department,
    ResearchDiscipline,
    StudyMode,
)

from .models import (
    AdmissionWindow,
    AdmissionOffering,
    DocumentRequirement,
)


User = get_user_model()


# ============================================================
# Common admission testing configuration
# ============================================================

class AdmissionTestBase(APITestCase):

    def setUp(self):

        # Create temporary users and portal roles

        self.users = {}

        roles = {
            "central": CENTRAL_ADMIN,
            "it": IT_ADMIN,
            "guide": RESEARCH_GUIDE,
            "scholar": SCHOLAR,
        }

        for username, role in roles.items():

            group, _ = Group.objects.get_or_create(
                name=role
            )

            user = User.objects.create_user(
                username=username,
                email=f"{username}@example.com"
            )

            user.groups.add(group)

            self.users[username] = user

        # Create a user without any portal role

        self.users["unassigned"] = (
            User.objects.create_user(
                username="unassigned",
                email="unassigned@example.com"
            )
        )

        # Create temporary departments

        self.department = Department.objects.create(
            code="COM",
            name="Commerce"
        )

        self.second_department = Department.objects.create(
            code="MGT",
            name="Management"
        )

        # Create research disciplines

        self.discipline = ResearchDiscipline.objects.create(
            code="FIN",
            name="Finance"
        )

        self.discipline.departments.add(
            self.department,
            self.second_department
        )

        self.other_discipline = (
            ResearchDiscipline.objects.create(
                code="MKT",
                name="Marketing"
            )
        )

        self.other_discipline.departments.add(
            self.second_department
        )

        # Create academic year

        self.year = AcademicYear.objects.create(
            name="2026-2027",
            start_date=date(2026, 6, 1),
            end_date=date(2027, 5, 31)
        )

        # Create admission batches

        self.batch = AdmissionBatch.objects.create(
            name="January 2027",
            academic_year=self.year,
            admission_date=date(2027, 1, 1)
        )

        self.second_batch = AdmissionBatch.objects.create(
            name="July 2026",
            academic_year=self.year,
            admission_date=date(2026, 7, 1)
        )

        # Dynamic admission dates

        self.now = timezone.now()

        self.opens_at = self.now - timedelta(days=1)

        self.closes_at = self.now + timedelta(days=30)

        # Management API URLs

        self.base_url = "/api/admissions/"

        self.management_url = (
            f"{self.base_url}manage/"
        )

        self.window_url = (
            f"{self.management_url}windows/"
        )

        self.offering_url = (
            f"{self.management_url}offerings/"
        )

        self.document_url = (
            f"{self.management_url}document-requirements/"
        )

        # Public API URL

        self.public_window_url = (
            f"{self.base_url}windows/"
        )

        # Management list endpoints

        self.management_urls = [
            self.window_url,
            self.offering_url,
            self.document_url,
        ]

        # Restricted portal users

        self.restricted_users = [
            "it",
            "guide",
            "scholar",
            "unassigned",
        ]

    # JWT authentication helper

    def authenticate(self, username):

        user = self.users[username]

        token = AccessToken.for_user(user)

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {token}"
        )

    # Remove authentication credentials

    def clear_authentication(self):

        self.client.credentials()

    # Create an admission window

    def create_window(self, **overrides):

        data = {
            "title": "Test PhD Admissions",
            "admission_batch": self.batch,
            "opens_at": self.opens_at,
            "closes_at": self.closes_at,
            "instructions": "Test admission instructions.",
            "is_enabled": False,
            "created_by": self.users["central"],
        }

        data.update(overrides)

        return AdmissionWindow.objects.create(
            **data
        )

    # Create an admission offering

    def create_offering(self, window, **overrides):

        data = {
            "admission_window": window,
            "department": self.department,
            "research_discipline": self.discipline,
            "study_mode": StudyMode.FULL_TIME,
            "is_active": True,
        }

        data.update(overrides)

        return AdmissionOffering.objects.create(
            **data
        )

    # Create a document requirement

    def create_document(self, window, **overrides):

        data = {
            "admission_window": window,
            "name": "PG Degree Certificate",
            "description": "Upload your PG certificate.",
            "is_required": True,
            "applicable_to": "ALL",
            "allow_pdf": True,
            "allow_jpg": False,
            "allow_png": False,
            "max_size_mb": 5,
            "display_order": 1,
            "is_active": True,
        }

        data.update(overrides)

        return DocumentRequirement.objects.create(
            **data
        )

    # Create a published admission window
    # with an eligible offering

    def create_published_window(self, **overrides):

        window = self.create_window(**overrides)

        self.create_offering(window)

        window.is_enabled = True

        window.save(
            update_fields=["is_enabled", "updated_at"]
        )

        return window

    # Generate valid admission window request data

    def window_payload(self, **overrides):

        data = {
            "title": "Test PhD Admissions",
            "admission_batch": self.batch.pk,
            "opens_at": self.opens_at.isoformat(),
            "closes_at": self.closes_at.isoformat(),
            "instructions": "Test admission instructions.",
            "is_enabled": False,
        }

        data.update(overrides)

        return data

    # Generate valid offering request data

    def offering_payload(self, window, **overrides):

        data = {
            "admission_window": window.pk,
            "department": self.department.pk,
            "research_discipline": self.discipline.pk,
            "study_mode": StudyMode.FULL_TIME,
            "is_active": True,
        }

        data.update(overrides)

        return data

    # Generate valid document requirement request data

    def document_payload(self, window, **overrides):

        data = {
            "admission_window": window.pk,
            "name": "PG Degree Certificate",
            "description": "Upload your PG certificate.",
            "is_required": True,
            "applicable_to": "ALL",
            "allow_pdf": True,
            "allow_jpg": False,
            "allow_png": False,
            "max_size_mb": 5,
            "display_order": 1,
            "is_active": True,
        }

        data.update(overrides)

        return data


# ============================================================
# Admission authentication and permission tests
# ============================================================

class AdmissionPermissionTests(AdmissionTestBase):

    # Test 1 - Anonymous management list access

    def test_unauthenticated_management_access(self):

        for url in self.management_urls:

            with self.subTest(url=url):

                response = self.client.get(url)

                self.assertEqual(
                    response.status_code,
                    status.HTTP_401_UNAUTHORIZED
                )

    # Test 2 - Central Administrator management access

    def test_central_admin_management_access(self):

        self.authenticate("central")

        for url in self.management_urls:

            with self.subTest(url=url):

                response = self.client.get(url)

                self.assertEqual(
                    response.status_code,
                    status.HTTP_200_OK
                )

                self.assertEqual(
                    response.data["count"],
                    0
                )

    # Test 3 - Other roles cannot access management lists

    def test_restricted_management_access(self):

        for username in self.restricted_users:

            self.authenticate(username)

            for url in self.management_urls:

                with self.subTest(
                    username=username,
                    url=url
                ):

                    response = self.client.get(url)

                    self.assertEqual(
                        response.status_code,
                        status.HTTP_403_FORBIDDEN
                    )

    # Test 4 - Anonymous window creation denied

    def test_unauthenticated_window_creation(self):

        response = self.client.post(
            self.window_url,
            self.window_payload(),
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

        self.assertEqual(
            AdmissionWindow.objects.count(),
            0
        )

    # Test 5 - Restricted users cannot create windows

    def test_restricted_window_creation(self):

        for username in self.restricted_users:

            with self.subTest(username=username):

                self.authenticate(username)

                response = self.client.post(
                    self.window_url,
                    self.window_payload(),
                    format="json"
                )

                self.assertEqual(
                    response.status_code,
                    status.HTTP_403_FORBIDDEN
                )

        self.assertEqual(
            AdmissionWindow.objects.count(),
            0
        )

    # Test 6 - Restricted users cannot create offerings

    def test_restricted_offering_creation(self):

        window = self.create_window()

        for username in self.restricted_users:

            with self.subTest(username=username):

                self.authenticate(username)

                response = self.client.post(
                    self.offering_url,
                    self.offering_payload(window),
                    format="json"
                )

                self.assertEqual(
                    response.status_code,
                    status.HTTP_403_FORBIDDEN
                )

        self.assertEqual(
            AdmissionOffering.objects.count(),
            0
        )

    # Test 7 - Restricted users cannot create documents

    def test_restricted_document_creation(self):

        window = self.create_window()

        for username in self.restricted_users:

            with self.subTest(username=username):

                self.authenticate(username)

                response = self.client.post(
                    self.document_url,
                    self.document_payload(window),
                    format="json"
                )

                self.assertEqual(
                    response.status_code,
                    status.HTTP_403_FORBIDDEN
                )

        self.assertEqual(
            DocumentRequirement.objects.count(),
            0
        )

    # Test 8 - Restricted management detail access

    def test_restricted_detail_access(self):

        window = self.create_window()

        offering = self.create_offering(window)

        document = self.create_document(window)

        urls = [
            f"{self.window_url}{window.pk}/",
            f"{self.offering_url}{offering.pk}/",
            f"{self.document_url}{document.pk}/",
        ]

        for username in self.restricted_users:

            self.authenticate(username)

            for url in urls:

                with self.subTest(
                    username=username,
                    url=url
                ):

                    response = self.client.get(url)

                    self.assertEqual(
                        response.status_code,
                        status.HTTP_403_FORBIDDEN
                    )

    # Test 9 - Restricted partial updates

    def test_restricted_partial_updates(self):

        window = self.create_window()

        offering = self.create_offering(window)

        document = self.create_document(window)

        requests = [
            (
                f"{self.window_url}{window.pk}/",
                {"title": "Unauthorized title"}
            ),
            (
                f"{self.offering_url}{offering.pk}/",
                {"is_active": False}
            ),
            (
                f"{self.document_url}{document.pk}/",
                {"is_required": False}
            ),
        ]

        for username in self.restricted_users:

            self.authenticate(username)

            for url, payload in requests:

                with self.subTest(
                    username=username,
                    url=url
                ):

                    response = self.client.patch(
                        url,
                        payload,
                        format="json"
                    )

                    self.assertEqual(
                        response.status_code,
                        status.HTTP_403_FORBIDDEN
                    )

        window.refresh_from_db()
        offering.refresh_from_db()
        document.refresh_from_db()

        self.assertEqual(
            window.title,
            "Test PhD Admissions"
        )

        self.assertTrue(offering.is_active)

        self.assertTrue(document.is_required)

    # Test 10 - Restricted full updates

    def test_restricted_full_updates(self):

        window = self.create_window()

        offering = self.create_offering(window)

        document = self.create_document(window)

        requests = [
            (
                f"{self.window_url}{window.pk}/",
                self.window_payload(
                    title="Unauthorized replacement"
                )
            ),
            (
                f"{self.offering_url}{offering.pk}/",
                self.offering_payload(
                    window,
                    is_active=False
                )
            ),
            (
                f"{self.document_url}{document.pk}/",
                self.document_payload(
                    window,
                    is_required=False
                )
            ),
        ]

        for username in self.restricted_users:

            self.authenticate(username)

            for url, payload in requests:

                with self.subTest(
                    username=username,
                    url=url
                ):

                    response = self.client.put(
                        url,
                        payload,
                        format="json"
                    )

                    self.assertEqual(
                        response.status_code,
                        status.HTTP_403_FORBIDDEN
                    )

        window.refresh_from_db()
        offering.refresh_from_db()
        document.refresh_from_db()

        self.assertEqual(
            window.title,
            "Test PhD Admissions"
        )

        self.assertTrue(offering.is_active)

        self.assertTrue(document.is_required)

    # Test 11 - Permanent deletion protection

    def test_permanent_deletion_protection(self):

        window = self.create_window()

        offering = self.create_offering(window)

        document = self.create_document(window)

        urls = [
            f"{self.window_url}{window.pk}/",
            f"{self.offering_url}{offering.pk}/",
            f"{self.document_url}{document.pk}/",
        ]

        for username in self.users:

            self.authenticate(username)

            for url in urls:

                with self.subTest(
                    username=username,
                    url=url
                ):

                    response = self.client.delete(url)

                    self.assertIn(
                        response.status_code,
                        (
                            status.HTTP_403_FORBIDDEN,
                            status.HTTP_405_METHOD_NOT_ALLOWED,
                        )
                    )

        self.assertEqual(
            AdmissionWindow.objects.count(),
            1
        )

        self.assertEqual(
            AdmissionOffering.objects.count(),
            1
        )

        self.assertEqual(
            DocumentRequirement.objects.count(),
            1
        )

    # Test 12 - Anonymous public admission list

    def test_anonymous_public_admission_list(self):

        response = self.client.get(
            self.public_window_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["count"],
            0
        )

    # Test 13 - Anonymous published admission access

    def test_anonymous_published_window_access(self):

        window = self.create_published_window()

        response = self.client.get(
            f"{self.public_window_url}{window.pk}/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["id"],
            window.pk
        )

        self.assertTrue(
            response.data["is_open"]
        )

    # Test 14 - Disabled admission protection

    def test_disabled_window_hidden_from_public(self):

        window = self.create_window()

        self.create_offering(window)

        urls = [
            f"{self.public_window_url}{window.pk}/",

            (
                f"{self.public_window_url}"
                f"{window.pk}/offerings/"
            ),

            (
                f"{self.public_window_url}"
                f"{window.pk}/document-requirements/"
            ),

            (
                f"{self.public_window_url}"
                f"{window.pk}/notice/"
            ),
        ]

        for url in urls:

            with self.subTest(url=url):

                response = self.client.get(url)

                self.assertEqual(
                    response.status_code,
                    status.HTTP_404_NOT_FOUND
                )

        response = self.client.get(
            self.public_window_url
        )

        self.assertEqual(
            response.data["count"],
            0
        )

    # Test 15 - Public endpoints are read-only

    def test_public_endpoints_are_read_only(self):

        window = self.create_published_window()

        detail_url = (
            f"{self.public_window_url}{window.pk}/"
        )

        requests = [
            ("post", self.public_window_url),
            ("put", detail_url),
            ("patch", detail_url),
            ("delete", detail_url),
        ]

        for method, url in requests:

            with self.subTest(method=method, url=url):

                response = getattr(
                    self.client,
                    method
                )(
                    url,
                    {},
                    format="json"
                )

                self.assertIn(
                    response.status_code,
                    (
                        status.HTTP_403_FORBIDDEN,
                        status.HTTP_405_METHOD_NOT_ALLOWED,
                    )
                )

        self.assertEqual(
            AdmissionWindow.objects.count(),
            1
        )

        window.refresh_from_db()

        self.assertTrue(window.is_enabled)

    # Test 16 - Restricted management notice access

    def test_restricted_management_notice_access(self):

        window = self.create_window()

        url = (
            f"{self.window_url}{window.pk}/notice/"
        )

        for username in self.restricted_users:

            with self.subTest(username=username):

                self.authenticate(username)

                response = self.client.get(url)

                self.assertEqual(
                    response.status_code,
                    status.HTTP_403_FORBIDDEN
                )

    # Test 17 - Anonymous management notice access

    def test_unauthenticated_management_notice_access(self):

        window = self.create_window()

        response = self.client.get(
            f"{self.window_url}{window.pk}/notice/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    # Test 18 - Invalid JWT rejection

    def test_invalid_jwt_rejected(self):

        self.client.credentials(
            HTTP_AUTHORIZATION="Bearer invalid-test-token"
        )

        response = self.client.get(
            self.window_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )


# ============================================================
# Admission window validation and audit tests
# ============================================================

class AdmissionWindowTests(AdmissionTestBase):

    def setUp(self):

        super().setUp()

        # Authenticate as Central Administrator

        self.authenticate("central")

    # Test 1 - Create admission window

    def test_create_admission_window(self):

        response = self.client.post(
            self.window_url,
            self.window_payload(),
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
            response.data
        )

        self.assertEqual(
            AdmissionWindow.objects.count(),
            1
        )

        window = AdmissionWindow.objects.get(
            pk=response.data["id"]
        )

        self.assertEqual(
            window.title,
            "Test PhD Admissions"
        )

        self.assertEqual(
            window.admission_batch,
            self.batch
        )

        self.assertFalse(window.is_enabled)

        self.assertFalse(window.is_open)

        self.assertEqual(
            window.status,
            "DISABLED"
        )

        self.assertEqual(
            window.created_by,
            self.users["central"]
        )

        self.assertIsNone(window.updated_by)

        self.assertFalse(
            response.data["has_admission_notice"]
        )

        self.assertNotIn(
            "admission_notice",
            response.data
        )

    # Test 2 - Prevent creation audit manipulation

    def test_creation_audit_fields_protected(self):

        payload = self.window_payload(
            created_by=self.users["scholar"].pk,
            updated_by=self.users["guide"].pk,
            created_by_username="scholar",
            updated_by_username="guide",
            status="OPEN",
            is_open=True,
            has_admission_notice=True
        )

        response = self.client.post(
            self.window_url,
            payload,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
            response.data
        )

        window = AdmissionWindow.objects.get(
            pk=response.data["id"]
        )

        self.assertEqual(
            window.created_by,
            self.users["central"]
        )

        self.assertIsNone(window.updated_by)

        self.assertEqual(
            response.data["created_by_username"],
            "central"
        )

        self.assertEqual(
            response.data["status"],
            "DISABLED"
        )

        self.assertFalse(
            response.data["is_open"]
        )

        self.assertFalse(
            response.data["has_admission_notice"]
        )

    # Test 3 - Record the actual updating administrator

    def test_update_audit_fields_protected(self):

        window = self.create_window()

        original_created_at = window.created_at

        # Create a second Central Administrator

        second_admin = User.objects.create_user(
            username="second_central",
            email="second_central@example.com"
        )

        central_group = Group.objects.get(
            name=CENTRAL_ADMIN
        )

        second_admin.groups.add(central_group)

        self.users["second_central"] = second_admin

        self.authenticate("second_central")

        response = self.client.patch(
            f"{self.window_url}{window.pk}/",
            {
                "title": "Updated Admission Window",
                "created_by": self.users["scholar"].pk,
                "updated_by": self.users["guide"].pk,
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
            response.data
        )

        window.refresh_from_db()

        self.assertEqual(
            window.title,
            "Updated Admission Window"
        )

        self.assertEqual(
            window.created_by,
            self.users["central"]
        )

        self.assertEqual(
            window.updated_by,
            second_admin
        )

        self.assertEqual(
            window.created_at,
            original_created_at
        )

        self.assertEqual(
            response.data["created_by_username"],
            "central"
        )

        self.assertEqual(
            response.data["updated_by_username"],
            "second_central"
        )

    # Test 4 - Full admission window replacement

    def test_replace_admission_window(self):

        window = self.create_window()

        payload = self.window_payload(
            title="Replaced Admission Window",
            instructions="Updated admission instructions."
        )

        response = self.client.put(
            f"{self.window_url}{window.pk}/",
            payload,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
            response.data
        )

        window.refresh_from_db()

        self.assertEqual(
            window.title,
            "Replaced Admission Window"
        )

        self.assertEqual(
            window.instructions,
            "Updated admission instructions."
        )

        self.assertFalse(window.is_enabled)

        self.assertEqual(
            window.created_by,
            self.users["central"]
        )

        self.assertEqual(
            window.updated_by,
            self.users["central"]
        )

        self.assertEqual(
            AdmissionWindow.objects.count(),
            1
        )

    # Test 5 - Mandatory admission window fields

    def test_missing_window_fields(self):

        required_fields = [
            "title",
            "admission_batch",
            "opens_at",
            "closes_at",
        ]

        for field in required_fields:

            with self.subTest(field=field):

                payload = self.window_payload()

                payload.pop(field)

                response = self.client.post(
                    self.window_url,
                    payload,
                    format="json"
                )

                self.assertEqual(
                    response.status_code,
                    status.HTTP_400_BAD_REQUEST,
                    response.data
                )

                self.assertIn(
                    field,
                    response.data
                )

        self.assertEqual(
            AdmissionWindow.objects.count(),
            0
        )

    # Test 6 - Empty and whitespace-only titles

    def test_invalid_window_titles(self):

        invalid_titles = [
            "",
            "   ",
            "\t",
            "A" * 201,
        ]

        for title in invalid_titles:

            with self.subTest(title=title):

                response = self.client.post(
                    self.window_url,
                    self.window_payload(
                        title=title
                    ),
                    format="json"
                )

                self.assertEqual(
                    response.status_code,
                    status.HTTP_400_BAD_REQUEST,
                    response.data
                )

                self.assertIn(
                    "title",
                    response.data
                )

        self.assertEqual(
            AdmissionWindow.objects.count(),
            0
        )

    # Test 7 - Duplicate title in the same batch

    def test_duplicate_window_title_same_batch(self):

        self.create_window()

        response = self.client.post(
            self.window_url,
            self.window_payload(),
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
            response.data
        )

        self.assertIn(
            "non_field_errors",
            response.data
        )

        self.assertEqual(
            AdmissionWindow.objects.count(),
            1
        )

    # Test 8 - Same title in different batches

    def test_same_window_title_different_batches(self):

        self.create_window()

        response = self.client.post(
            self.window_url,
            self.window_payload(
                admission_batch=self.second_batch.pk
            ),
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
            response.data
        )

        self.assertEqual(
            AdmissionWindow.objects.count(),
            2
        )

        self.assertTrue(
            AdmissionWindow.objects.filter(
                title="Test PhD Admissions",
                admission_batch=self.second_batch
            ).exists()
        )

    # Test 9 - Invalid admission date ranges

    def test_invalid_window_date_ranges(self):

        invalid_ranges = [
            (
                self.now,
                self.now
            ),
            (
                self.now,
                self.now - timedelta(days=1)
            ),
        ]

        for opening, closing in invalid_ranges:

            with self.subTest(
                opening=opening,
                closing=closing
            ):

                payload = self.window_payload(
                    opens_at=opening.isoformat(),
                    closes_at=closing.isoformat()
                )

                response = self.client.post(
                    self.window_url,
                    payload,
                    format="json"
                )

                self.assertEqual(
                    response.status_code,
                    status.HTTP_400_BAD_REQUEST,
                    response.data
                )

                self.assertIn(
                    "closes_at",
                    response.data
                )

        self.assertEqual(
            AdmissionWindow.objects.count(),
            0
        )

    # Test 10 - Invalid partial date updates

    def test_invalid_window_date_patch(self):

        window = self.create_window()

        original_opening = window.opens_at

        original_closing = window.closes_at

        invalid_updates = [
            {
                "opens_at": (
                    original_closing + timedelta(days=1)
                ).isoformat()
            },
            {
                "closes_at": (
                    original_opening - timedelta(days=1)
                ).isoformat()
            },
            {
                "closes_at": original_opening.isoformat()
            },
        ]

        for payload in invalid_updates:

            with self.subTest(payload=payload):

                response = self.client.patch(
                    f"{self.window_url}{window.pk}/",
                    payload,
                    format="json"
                )

                self.assertEqual(
                    response.status_code,
                    status.HTTP_400_BAD_REQUEST,
                    response.data
                )

                window.refresh_from_db()

                self.assertEqual(
                    window.opens_at,
                    original_opening
                )

                self.assertEqual(
                    window.closes_at,
                    original_closing
                )

                self.assertIsNone(
                    window.updated_by
                )

    # Test 11 - Nonexistent admission batch

    def test_nonexistent_admission_batch(self):

        response = self.client.post(
            self.window_url,
            self.window_payload(
                admission_batch=99999
            ),
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
            response.data
        )

        self.assertIn(
            "admission_batch",
            response.data
        )

        self.assertEqual(
            AdmissionWindow.objects.count(),
            0
        )

    # Test 12 - Inactive admission batch

    def test_inactive_admission_batch(self):

        self.batch.is_active = False

        self.batch.save(
            update_fields=["is_active"]
        )

        response = self.client.post(
            self.window_url,
            self.window_payload(),
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
            response.data
        )

        self.assertIn(
            "admission_batch",
            response.data
        )

        self.assertEqual(
            AdmissionWindow.objects.count(),
            0
        )

    # Test 13 - Inactive academic year

    def test_inactive_academic_year(self):

        self.year.is_active = False

        self.year.save(
            update_fields=["is_active"]
        )

        response = self.client.post(
            self.window_url,
            self.window_payload(),
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
            response.data
        )

        self.assertIn(
            "admission_batch",
            response.data
        )

        self.assertEqual(
            AdmissionWindow.objects.count(),
            0
        )

    # Test 14 - Prevent initially enabled windows

    def test_cannot_create_enabled_window(self):

        response = self.client.post(
            self.window_url,
            self.window_payload(
                is_enabled=True
            ),
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
            response.data
        )

        self.assertEqual(
            AdmissionWindow.objects.count(),
            0
        )

    # Test 15 - Prevent enabling without offerings

    def test_cannot_enable_window_without_offerings(self):

        window = self.create_window()

        response = self.client.patch(
            f"{self.window_url}{window.pk}/",
            {
                "is_enabled": True
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
            response.data
        )

        window.refresh_from_db()

        self.assertFalse(window.is_enabled)

        self.assertFalse(window.is_open)

        self.assertIsNone(window.updated_by)

    # Test 16 - Prevent publication with inactive offerings

    def test_cannot_enable_window_with_inactive_offerings(self):

        window = self.create_window()

        self.create_offering(
            window,
            is_active=False
        )

        response = self.client.patch(
            f"{self.window_url}{window.pk}/",
            {
                "is_enabled": True
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
            response.data
        )

        window.refresh_from_db()

        self.assertFalse(window.is_enabled)

        self.assertEqual(
            window.status,
            "DISABLED"
        )

        self.assertIsNone(window.updated_by)

    # Test 17 - Publish a configured admission window

    def test_enable_configured_admission_window(self):

        window = self.create_window()

        offering = self.create_offering(window)

        response = self.client.patch(
            f"{self.window_url}{window.pk}/",
            {
                "is_enabled": True
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
            response.data
        )

        window.refresh_from_db()

        offering.refresh_from_db()

        self.assertTrue(window.is_enabled)

        self.assertTrue(window.is_open)

        self.assertEqual(
            window.status,
            "OPEN"
        )

        self.assertTrue(offering.is_available)

        self.assertEqual(
            window.updated_by,
            self.users["central"]
        )

        self.assertEqual(
            response.data["status"],
            "OPEN"
        )

        self.assertTrue(
            response.data["is_open"]
        )

        # Verify public visibility after publication

        self.clear_authentication()

        public_response = self.client.get(
            f"{self.public_window_url}{window.pk}/"
        )

        self.assertEqual(
            public_response.status_code,
            status.HTTP_200_OK
        )

    # Test 18 - Disable a published admission window

    def test_disable_published_admission_window(self):

        window = self.create_published_window()

        document = self.create_document(window)

        offering = AdmissionOffering.objects.get(
            admission_window=window
        )

        response = self.client.patch(
            f"{self.window_url}{window.pk}/",
            {
                "is_enabled": False
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
            response.data
        )

        window.refresh_from_db()

        offering.refresh_from_db()

        document.refresh_from_db()

        self.assertFalse(window.is_enabled)

        self.assertFalse(window.is_open)

        self.assertEqual(
            window.status,
            "DISABLED"
        )

        # Underlying configurations must remain intact

        self.assertTrue(offering.is_active)

        self.assertFalse(offering.is_available)

        self.assertTrue(document.is_active)

        self.assertEqual(
            AdmissionOffering.objects.count(),
            1
        )

        self.assertEqual(
            DocumentRequirement.objects.count(),
            1
        )

        # Verify public access is withdrawn

        self.clear_authentication()

        public_response = self.client.get(
            f"{self.public_window_url}{window.pk}/"
        )

        self.assertEqual(
            public_response.status_code,
            status.HTTP_404_NOT_FOUND
        )

class AdmissionOfferingTests(AdmissionTestBase):

    def setUp(self):

        super().setUp()

        self.authenticate("central")

        self.window = self.create_window()


    # Test 1 - Create full-time offering

    def test_create_full_time_offering(self):

        response = self.client.post(
            self.offering_url,
            self.offering_payload(self.window),
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
            response.data
        )

        self.assertEqual(
            AdmissionOffering.objects.count(),
            1
        )

        offering = AdmissionOffering.objects.get(
            pk=response.data["id"]
        )

        self.assertEqual(
            offering.admission_window,
            self.window
        )

        self.assertEqual(
            offering.department,
            self.department
        )

        self.assertEqual(
            offering.research_discipline,
            self.discipline
        )

        self.assertEqual(
            offering.study_mode,
            StudyMode.FULL_TIME
        )

        self.assertTrue(offering.is_active)

        self.assertFalse(offering.is_available)


    # Test 2 - Create part-time offering

    def test_create_part_time_offering(self):

        response = self.client.post(
            self.offering_url,
            self.offering_payload(
                self.window,
                study_mode=StudyMode.PART_TIME
            ),
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
            response.data
        )

        self.assertEqual(
            response.data["study_mode"],
            StudyMode.PART_TIME
        )

        self.assertEqual(
            response.data["study_mode_display"],
            "Part-time"
        )

        self.assertTrue(response.data["is_active"])

        self.assertFalse(response.data["is_available"])


    # Test 3 - Both study modes allowed

    def test_both_study_modes_allowed(self):

        self.create_offering(self.window)

        response = self.client.post(
            self.offering_url,
            self.offering_payload(
                self.window,
                study_mode=StudyMode.PART_TIME
            ),
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
            response.data
        )

        self.assertEqual(
            AdmissionOffering.objects.filter(
                admission_window=self.window
            ).count(),
            2
        )


    # Test 4 - Same discipline in another eligible department

    def test_second_eligible_department(self):

        self.create_offering(self.window)

        response = self.client.post(
            self.offering_url,
            self.offering_payload(
                self.window,
                department=self.second_department.pk
            ),
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
            response.data
        )

        self.assertEqual(
            response.data["department"],
            self.second_department.pk
        )

        self.assertEqual(
            AdmissionOffering.objects.count(),
            2
        )


    # Test 5 - Duplicate offering rejected

    def test_duplicate_offering(self):

        self.create_offering(self.window)

        response = self.client.post(
            self.offering_url,
            self.offering_payload(self.window),
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn(
            "non_field_errors",
            response.data
        )

        self.assertEqual(
            AdmissionOffering.objects.count(),
            1
        )


    # Test 6 - Same offering in another admission window

    def test_same_offering_different_windows(self):

        self.create_offering(self.window)

        second_window = self.create_window(
            title="Second PhD Admission Window",
            admission_batch=self.second_batch
        )

        response = self.client.post(
            self.offering_url,
            self.offering_payload(second_window),
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
            response.data
        )

        self.assertEqual(
            response.data["admission_window"],
            second_window.pk
        )

        self.assertEqual(
            AdmissionOffering.objects.count(),
            2
        )


    # Test 7 - Missing mandatory fields

    def test_missing_offering_fields(self):

        fields = [
            "admission_window",
            "department",
            "research_discipline",
            "study_mode",
        ]

        for field in fields:

            with self.subTest(field=field):

                payload = self.offering_payload(
                    self.window
                )

                payload.pop(field)

                response = self.client.post(
                    self.offering_url,
                    payload,
                    format="json"
                )

                self.assertEqual(
                    response.status_code,
                    status.HTTP_400_BAD_REQUEST
                )

                self.assertIn(field, response.data)

        self.assertEqual(
            AdmissionOffering.objects.count(),
            0
        )


    # Test 8 - Nonexistent foreign keys

    def test_nonexistent_offering_relations(self):

        fields = [
            "admission_window",
            "department",
            "research_discipline",
        ]

        for field in fields:

            with self.subTest(field=field):

                payload = self.offering_payload(
                    self.window
                )

                payload[field] = 999999

                response = self.client.post(
                    self.offering_url,
                    payload,
                    format="json"
                )

                self.assertEqual(
                    response.status_code,
                    status.HTTP_400_BAD_REQUEST
                )

                self.assertIn(field, response.data)

        self.assertEqual(
            AdmissionOffering.objects.count(),
            0
        )


    # Test 9 - Invalid study modes

    def test_invalid_study_modes(self):

        invalid_modes = [
            "ONLINE",
            "DISTANCE",
            "INVALID",
            "",
            None,
        ]

        for mode in invalid_modes:

            with self.subTest(study_mode=mode):

                response = self.client.post(
                    self.offering_url,
                    self.offering_payload(
                        self.window,
                        study_mode=mode
                    ),
                    format="json"
                )

                self.assertEqual(
                    response.status_code,
                    status.HTTP_400_BAD_REQUEST
                )

                self.assertIn(
                    "study_mode",
                    response.data
                )

        self.assertEqual(
            AdmissionOffering.objects.count(),
            0
        )


    # Test 10 - Invalid department and discipline relationship

    def test_invalid_department_discipline_relationship(self):

        self.assertFalse(
            self.other_discipline.departments.filter(
                pk=self.department.pk
            ).exists()
        )

        response = self.client.post(
            self.offering_url,
            self.offering_payload(
                self.window,
                department=self.department.pk,
                research_discipline=self.other_discipline.pk
            ),
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
            response.data
        )

        self.assertEqual(
            AdmissionOffering.objects.count(),
            0
        )


    # Test 11 - Inactive department rejected

    def test_inactive_department(self):

        self.department.is_active = False

        self.department.save(
            update_fields=["is_active"]
        )

        response = self.client.post(
            self.offering_url,
            self.offering_payload(self.window),
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
            response.data
        )

        self.assertEqual(
            AdmissionOffering.objects.count(),
            0
        )


    # Test 12 - Inactive research discipline rejected

    def test_inactive_research_discipline(self):

        self.discipline.is_active = False

        self.discipline.save(
            update_fields=["is_active"]
        )

        response = self.client.post(
            self.offering_url,
            self.offering_payload(self.window),
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
            response.data
        )

        self.assertEqual(
            AdmissionOffering.objects.count(),
            0
        )


    # Test 13 - Update offering study mode

    def test_update_offering_study_mode(self):

        offering = self.create_offering(self.window)

        response = self.client.patch(
            f"{self.offering_url}{offering.pk}/",
            {
                "study_mode": StudyMode.PART_TIME
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
            response.data
        )

        offering.refresh_from_db()

        self.assertEqual(
            offering.study_mode,
            StudyMode.PART_TIME
        )

        self.assertEqual(
            offering.department,
            self.department
        )

        self.assertEqual(
            offering.research_discipline,
            self.discipline
        )


    # Test 14 - Duplicate combination through PATCH

    def test_duplicate_offering_patch(self):

        self.create_offering(self.window)

        offering = self.create_offering(
            self.window,
            study_mode=StudyMode.PART_TIME
        )

        response = self.client.patch(
            f"{self.offering_url}{offering.pk}/",
            {
                "study_mode": StudyMode.FULL_TIME
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn(
            "non_field_errors",
            response.data
        )

        offering.refresh_from_db()

        self.assertEqual(
            offering.study_mode,
            StudyMode.PART_TIME
        )

        self.assertEqual(
            AdmissionOffering.objects.count(),
            2
        )


    # Test 15 - Invalid partial updates preserve original data

    def test_invalid_offering_patch(self):

        offering = self.create_offering(self.window)

        invalid_updates = [
            {"study_mode": "ONLINE"},
            {"department": 999999},
            {"research_discipline": 999999},
            {"admission_window": 999999},
            {"research_discipline": self.other_discipline.pk},
        ]

        for payload in invalid_updates:

            with self.subTest(payload=payload):

                response = self.client.patch(
                    f"{self.offering_url}{offering.pk}/",
                    payload,
                    format="json"
                )

                self.assertEqual(
                    response.status_code,
                    status.HTTP_400_BAD_REQUEST,
                    response.data
                )

                offering.refresh_from_db()

                self.assertEqual(
                    offering.admission_window,
                    self.window
                )

                self.assertEqual(
                    offering.department,
                    self.department
                )

                self.assertEqual(
                    offering.research_discipline,
                    self.discipline
                )

                self.assertEqual(
                    offering.study_mode,
                    StudyMode.FULL_TIME
                )


    # Test 16 - Deactivate offering under a disabled window

    def test_deactivate_offering_disabled_window(self):

        offering = self.create_offering(self.window)

        response = self.client.patch(
            f"{self.offering_url}{offering.pk}/",
            {
                "is_active": False
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
            response.data
        )

        offering.refresh_from_db()

        self.assertFalse(offering.is_active)

        self.assertFalse(offering.is_available)

        self.assertEqual(
            AdmissionOffering.objects.count(),
            1
        )


    # Test 17 - Reactivate an inactive offering

    def test_reactivate_offering(self):

        offering = self.create_offering(
            self.window,
            is_active=False
        )

        response = self.client.patch(
            f"{self.offering_url}{offering.pk}/",
            {
                "is_active": True
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
            response.data
        )

        offering.refresh_from_db()

        self.assertTrue(offering.is_active)

        self.assertFalse(offering.is_available)


    # Test 18 - Protect last active offering

    def test_protect_last_active_offering(self):

        window = self.create_published_window(
            title="Published Admission Window"
        )

        offering = AdmissionOffering.objects.get(
            admission_window=window
        )

        response = self.client.patch(
            f"{self.offering_url}{offering.pk}/",
            {
                "is_active": False
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
            response.data
        )

        offering.refresh_from_db()

        window.refresh_from_db()

        self.assertTrue(offering.is_active)

        self.assertTrue(offering.is_available)

        self.assertTrue(window.is_enabled)

        self.assertTrue(window.is_open)


    # Test 19 - Deactivate one of multiple active offerings

    def test_deactivate_one_of_multiple_offerings(self):

        window = self.create_published_window(
            title="Multiple Offering Window"
        )

        second_offering = self.create_offering(
            window,
            study_mode=StudyMode.PART_TIME
        )

        response = self.client.patch(
            f"{self.offering_url}{second_offering.pk}/",
            {
                "is_active": False
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
            response.data
        )

        second_offering.refresh_from_db()

        self.assertFalse(second_offering.is_active)

        self.assertFalse(second_offering.is_available)

        self.assertEqual(
            AdmissionOffering.objects.filter(
                admission_window=window,
                is_active=True
            ).count(),
            1
        )

        self.clear_authentication()

        public_response = self.client.get(
            f"{self.public_window_url}{window.pk}/offerings/"
        )

        self.assertEqual(
            public_response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            public_response.data["count"],
            1
        )

        self.assertEqual(
            public_response.data["results"][0]["study_mode"],
            StudyMode.FULL_TIME
        )


    # Test 20 - Offering availability follows window status

    def test_offering_availability(self):

        offering = self.create_offering(self.window)

        detail_url = (
            f"{self.offering_url}{offering.pk}/"
        )

        window_detail_url = (
            f"{self.window_url}{self.window.pk}/"
        )

        response = self.client.get(detail_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertTrue(response.data["is_active"])

        self.assertFalse(response.data["is_available"])

        enable_response = self.client.patch(
            window_detail_url,
            {
                "is_enabled": True
            },
            format="json"
        )

        self.assertEqual(
            enable_response.status_code,
            status.HTTP_200_OK,
            enable_response.data
        )

        response = self.client.get(detail_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertTrue(response.data["is_available"])

        disable_response = self.client.patch(
            window_detail_url,
            {
                "is_enabled": False
            },
            format="json"
        )

        self.assertEqual(
            disable_response.status_code,
            status.HTTP_200_OK,
            disable_response.data
        )

        response = self.client.get(detail_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertTrue(response.data["is_active"])

        self.assertFalse(response.data["is_available"])

class DocumentRequirementTests(AdmissionTestBase):

    def setUp(self):

        super().setUp()

        self.authenticate("central")

        self.window = self.create_window()


    # Test 1 - Create document requirement

    def test_create_document_requirement(self):

        response = self.client.post(
            self.document_url,
            self.document_payload(self.window),
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
            response.data
        )

        self.assertEqual(
            DocumentRequirement.objects.count(),
            1
        )

        document = DocumentRequirement.objects.get(
            pk=response.data["id"]
        )

        self.assertEqual(
            document.admission_window,
            self.window
        )

        self.assertEqual(
            document.name,
            "PG Degree Certificate"
        )

        self.assertTrue(document.is_required)

        self.assertTrue(document.is_active)

        self.assertTrue(document.allow_pdf)

        self.assertFalse(document.allow_jpg)

        self.assertFalse(document.allow_png)

        self.assertEqual(document.max_size_mb, 5)


    # Test 2 - Optional document requirement

    def test_optional_document_requirement(self):

        response = self.client.post(
            self.document_url,
            self.document_payload(
                self.window,
                name="Fellowship Certificate",
                is_required=False,
                applicable_to="FULL_TIME"
            ),
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
            response.data
        )

        self.assertFalse(
            response.data["is_required"]
        )

        self.assertEqual(
            response.data["applicable_to"],
            "FULL_TIME"
        )


    # Test 3 - All valid applicability choices

    def test_valid_document_applicability(self):

        choices = [
            "ALL",
            "FULL_TIME",
            "PART_TIME",
        ]

        for choice in choices:

            with self.subTest(applicable_to=choice):

                response = self.client.post(
                    self.document_url,
                    self.document_payload(
                        self.window,
                        name=f"Document {choice}",
                        applicable_to=choice
                    ),
                    format="json"
                )

                self.assertEqual(
                    response.status_code,
                    status.HTTP_201_CREATED,
                    response.data
                )

                self.assertEqual(
                    response.data["applicable_to"],
                    choice
                )

        self.assertEqual(
            DocumentRequirement.objects.count(),
            3
        )


    # Test 4 - Duplicate document name rejected

    def test_duplicate_document_name(self):

        self.create_document(self.window)

        response = self.client.post(
            self.document_url,
            self.document_payload(self.window),
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn(
            "non_field_errors",
            response.data
        )

        self.assertEqual(
            DocumentRequirement.objects.count(),
            1
        )


    # Test 5 - Same document name in different windows

    def test_same_document_different_windows(self):

        self.create_document(self.window)

        second_window = self.create_window(
            title="Second Admission Window",
            admission_batch=self.second_batch
        )

        response = self.client.post(
            self.document_url,
            self.document_payload(second_window),
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
            response.data
        )

        self.assertEqual(
            response.data["admission_window"],
            second_window.pk
        )

        self.assertEqual(
            DocumentRequirement.objects.count(),
            2
        )


    # Test 6 - Missing mandatory fields

    def test_missing_document_fields(self):

        fields = [
            "admission_window",
            "name",
        ]

        for field in fields:

            with self.subTest(field=field):

                payload = self.document_payload(
                    self.window
                )

                payload.pop(field)

                response = self.client.post(
                    self.document_url,
                    payload,
                    format="json"
                )

                self.assertEqual(
                    response.status_code,
                    status.HTTP_400_BAD_REQUEST
                )

                self.assertIn(
                    field,
                    response.data
                )

        self.assertEqual(
            DocumentRequirement.objects.count(),
            0
        )


    # Test 7 - Invalid document names

    def test_invalid_document_names(self):

        invalid_names = [
            "",
            "     ",
            "\t",
            None,
        ]

        for name in invalid_names:

            with self.subTest(name=name):

                response = self.client.post(
                    self.document_url,
                    self.document_payload(
                        self.window,
                        name=name
                    ),
                    format="json"
                )

                self.assertEqual(
                    response.status_code,
                    status.HTTP_400_BAD_REQUEST
                )

                self.assertIn(
                    "name",
                    response.data
                )

        self.assertEqual(
            DocumentRequirement.objects.count(),
            0
        )


    # Test 8 - Nonexistent admission window

    def test_nonexistent_document_window(self):

        payload = self.document_payload(
            self.window
        )

        payload["admission_window"] = 999999

        response = self.client.post(
            self.document_url,
            payload,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn(
            "admission_window",
            response.data
        )

        self.assertEqual(
            DocumentRequirement.objects.count(),
            0
        )


    # Test 9 - Invalid document applicability

    def test_invalid_document_applicability(self):

        invalid_choices = [
            "ONLINE",
            "INVALID",
            "DISTANCE",
            "",
            None,
        ]

        for choice in invalid_choices:

            with self.subTest(applicable_to=choice):

                response = self.client.post(
                    self.document_url,
                    self.document_payload(
                        self.window,
                        applicable_to=choice
                    ),
                    format="json"
                )

                self.assertEqual(
                    response.status_code,
                    status.HTTP_400_BAD_REQUEST
                )

                self.assertIn(
                    "applicable_to",
                    response.data
                )

        self.assertEqual(
            DocumentRequirement.objects.count(),
            0
        )


    # Test 10 - At least one file format required

    def test_document_without_file_formats(self):

        response = self.client.post(
            self.document_url,
            self.document_payload(
                self.window,
                allow_pdf=False,
                allow_jpg=False,
                allow_png=False
            ),
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn(
            "allow_pdf",
            response.data
        )

        self.assertEqual(
            DocumentRequirement.objects.count(),
            0
        )


    # Test 11 - Allowed file extension combinations

    def test_allowed_document_extensions(self):

        combinations = [
            (
                True,
                False,
                False,
                ["pdf"]
            ),
            (
                False,
                True,
                False,
                ["jpg", "jpeg"]
            ),
            (
                False,
                False,
                True,
                ["png"]
            ),
            (
                False,
                True,
                True,
                ["jpg", "jpeg", "png"]
            ),
            (
                True,
                True,
                False,
                ["pdf", "jpg", "jpeg"]
            ),
            (
                True,
                False,
                True,
                ["pdf", "png"]
            ),
            (
                True,
                True,
                True,
                ["pdf", "jpg", "jpeg", "png"]
            ),
        ]

        for index, combination in enumerate(combinations):

            pdf, jpg, png, expected = combination

            with self.subTest(
                pdf=pdf,
                jpg=jpg,
                png=png
            ):

                response = self.client.post(
                    self.document_url,
                    self.document_payload(
                        self.window,
                        name=f"Format Test {index}",
                        allow_pdf=pdf,
                        allow_jpg=jpg,
                        allow_png=png
                    ),
                    format="json"
                )

                self.assertEqual(
                    response.status_code,
                    status.HTTP_201_CREATED,
                    response.data
                )

                self.assertCountEqual(
                    response.data["allowed_extensions"],
                    expected
                )

        self.assertEqual(
            DocumentRequirement.objects.count(),
            7
        )


    # Test 12 - Invalid maximum file sizes

    def test_invalid_document_file_sizes(self):

        invalid_sizes = [
            -10,
            -1,
            0,
            21,
            100,
        ]

        for size in invalid_sizes:

            with self.subTest(max_size_mb=size):

                response = self.client.post(
                    self.document_url,
                    self.document_payload(
                        self.window,
                        max_size_mb=size
                    ),
                    format="json"
                )

                self.assertEqual(
                    response.status_code,
                    status.HTTP_400_BAD_REQUEST
                )

                self.assertIn(
                    "max_size_mb",
                    response.data
                )

        self.assertEqual(
            DocumentRequirement.objects.count(),
            0
        )


    # Test 13 - Valid maximum file size boundaries

    def test_valid_document_file_sizes(self):

        valid_sizes = [
            1,
            2,
            5,
            10,
            20,
        ]

        for size in valid_sizes:

            with self.subTest(max_size_mb=size):

                response = self.client.post(
                    self.document_url,
                    self.document_payload(
                        self.window,
                        name=f"Size Test {size}",
                        max_size_mb=size
                    ),
                    format="json"
                )

                self.assertEqual(
                    response.status_code,
                    status.HTTP_201_CREATED,
                    response.data
                )

                self.assertEqual(
                    response.data["max_size_mb"],
                    size
                )

                self.assertEqual(
                    response.data["max_size_bytes"],
                    size * 1024 * 1024
                )

        self.assertEqual(
            DocumentRequirement.objects.count(),
            5
        )


    # Test 14 - Negative display order rejected

    def test_negative_document_display_order(self):

        response = self.client.post(
            self.document_url,
            self.document_payload(
                self.window,
                display_order=-1
            ),
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn(
            "display_order",
            response.data
        )

        self.assertEqual(
            DocumentRequirement.objects.count(),
            0
        )


    # Test 15 - Zero display order accepted

    def test_zero_document_display_order(self):

        response = self.client.post(
            self.document_url,
            self.document_payload(
                self.window,
                display_order=0
            ),
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
            response.data
        )

        self.assertEqual(
            response.data["display_order"],
            0
        )


    # Test 16 - Update document requirement

    def test_update_document_requirement(self):

        document = self.create_document(self.window)

        response = self.client.patch(
            f"{self.document_url}{document.pk}/",
            {
                "is_required": False,
                "max_size_mb": 10,
                "applicable_to": "FULL_TIME",
                "display_order": 5,
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
            response.data
        )

        document.refresh_from_db()

        self.assertFalse(document.is_required)

        self.assertEqual(
            document.max_size_mb,
            10
        )

        self.assertEqual(
            document.max_size_bytes,
            10485760
        )

        self.assertEqual(
            document.applicable_to,
            "FULL_TIME"
        )

        self.assertEqual(
            document.display_order,
            5
        )

        self.assertEqual(
            document.admission_window,
            self.window
        )


    # Test 17 - Duplicate document name through PATCH

    def test_duplicate_document_name_patch(self):

        first_document = self.create_document(
            self.window
        )

        second_document = self.create_document(
            self.window,
            name="Research Proposal",
            display_order=2
        )

        response = self.client.patch(
            f"{self.document_url}{second_document.pk}/",
            {
                "name": first_document.name
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn(
            "non_field_errors",
            response.data
        )

        second_document.refresh_from_db()

        self.assertEqual(
            second_document.name,
            "Research Proposal"
        )

        self.assertEqual(
            DocumentRequirement.objects.count(),
            2
        )


    # Test 18 - Invalid updates preserve existing data

    def test_invalid_document_patch(self):

        document = self.create_document(self.window)

        invalid_updates = [
            {"name": ""},
            {"name": "   "},
            {"max_size_mb": 0},
            {"max_size_mb": 21},
            {"display_order": -1},
            {"applicable_to": "INVALID"},
            {"admission_window": 999999},
        ]

        for payload in invalid_updates:

            with self.subTest(payload=payload):

                response = self.client.patch(
                    f"{self.document_url}{document.pk}/",
                    payload,
                    format="json"
                )

                self.assertEqual(
                    response.status_code,
                    status.HTTP_400_BAD_REQUEST,
                    response.data
                )

                document.refresh_from_db()

                self.assertEqual(
                    document.name,
                    "PG Degree Certificate"
                )

                self.assertEqual(
                    document.max_size_mb,
                    5
                )

                self.assertEqual(
                    document.display_order,
                    1
                )

                self.assertEqual(
                    document.applicable_to,
                    "ALL"
                )

                self.assertEqual(
                    document.admission_window,
                    self.window
                )


    # Test 19 - Prevent removal of last permitted format

    def test_remove_last_document_format(self):

        document = self.create_document(self.window)

        response = self.client.patch(
            f"{self.document_url}{document.pk}/",
            {
                "allow_pdf": False
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn(
            "allow_pdf",
            response.data
        )

        document.refresh_from_db()

        self.assertTrue(document.allow_pdf)

        self.assertFalse(document.allow_jpg)

        self.assertFalse(document.allow_png)


    # Test 20 - Change permitted file formats

    def test_change_document_formats(self):

        document = self.create_document(self.window)

        response = self.client.patch(
            f"{self.document_url}{document.pk}/",
            {
                "allow_pdf": False,
                "allow_jpg": True,
                "allow_png": True,
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
            response.data
        )

        self.assertCountEqual(
            response.data["allowed_extensions"],
            ["jpg", "jpeg", "png"]
        )

        document.refresh_from_db()

        self.assertFalse(document.allow_pdf)

        self.assertTrue(document.allow_jpg)

        self.assertTrue(document.allow_png)


    # Test 21 - Deactivate document requirement

    def test_deactivate_document_requirement(self):

        document = self.create_document(self.window)

        response = self.client.patch(
            f"{self.document_url}{document.pk}/",
            {
                "is_active": False
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
            response.data
        )

        document.refresh_from_db()

        self.assertFalse(document.is_active)

        self.assertTrue(document.is_required)

        self.assertEqual(
            DocumentRequirement.objects.count(),
            1
        )


    # Test 22 - Reactivate document requirement

    def test_reactivate_document_requirement(self):

        document = self.create_document(
            self.window,
            is_active=False
        )

        response = self.client.patch(
            f"{self.document_url}{document.pk}/",
            {
                "is_active": True
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
            response.data
        )

        document.refresh_from_db()

        self.assertTrue(document.is_active)

        self.assertEqual(
            document.max_size_mb,
            5
        )

        self.assertEqual(
            DocumentRequirement.objects.count(),
            1
        )


    # Test 23 - Inactive documents hidden from public

    def test_inactive_document_hidden_from_public(self):

        window = self.create_published_window(
            title="Published Document Window"
        )

        active_document = self.create_document(
            window
        )

        inactive_document = self.create_document(
            window,
            name="Inactive Certificate",
            display_order=2,
            is_active=False
        )

        self.clear_authentication()

        response = self.client.get(
            f"{self.public_window_url}"
            f"{window.pk}/document-requirements/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["count"],
            1
        )

        returned_ids = [
            item["id"]
            for item in response.data["results"]
        ]

        self.assertIn(
            active_document.pk,
            returned_ids
        )

        self.assertNotIn(
            inactive_document.pk,
            returned_ids
        )


    # Test 24 - Computed fields protected from modification

    def test_document_computed_fields_protected(self):

        payload = self.document_payload(
            self.window
        )

        payload["max_size_bytes"] = 1

        payload["allowed_extensions"] = [
            "exe",
            "zip"
        ]

        payload["applicable_to_display"] = (
            "Unauthorized value"
        )

        response = self.client.post(
            self.document_url,
            payload,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
            response.data
        )

        self.assertEqual(
            response.data["max_size_bytes"],
            5242880
        )

        self.assertCountEqual(
            response.data["allowed_extensions"],
            ["pdf"]
        )

        self.assertEqual(
            response.data["applicable_to_display"],
            "All applicants"
        )

        document = DocumentRequirement.objects.get(
            pk=response.data["id"]
        )

        self.assertEqual(
            document.max_size_mb,
            5
        )

        self.assertTrue(document.allow_pdf)

        self.assertFalse(document.allow_jpg)

        self.assertFalse(document.allow_png)


class PublicAdmissionTests(AdmissionTestBase):

    def setUp(self):

        super().setUp()

        self.clear_authentication()

        # Published admission window

        self.window = self.create_published_window()

        # Existing full-time offering

        self.full_time = AdmissionOffering.objects.get(
            admission_window=self.window
        )

        # Part-time offering

        self.part_time = self.create_offering(
            self.window,
            study_mode=StudyMode.PART_TIME
        )

        # Second department offering

        self.second_offering = self.create_offering(
            self.window,
            department=self.second_department,
            study_mode=StudyMode.FULL_TIME
        )

        # Common document

        self.common_document = self.create_document(
            self.window,
            name="PG Degree Certificate",
            applicable_to="ALL",
            display_order=1
        )

        # Full-time document

        self.full_time_document = self.create_document(
            self.window,
            name="Fellowship Certificate",
            applicable_to="FULL_TIME",
            is_required=False,
            display_order=2
        )

        # Part-time document

        self.part_time_document = self.create_document(
            self.window,
            name="No Objection Certificate",
            applicable_to="PART_TIME",
            display_order=3
        )

        # Public API URLs

        self.detail_url = (
            f"{self.public_window_url}{self.window.pk}/"
        )

        self.offerings_url = (
            f"{self.detail_url}offerings/"
        )

        self.documents_url = (
            f"{self.detail_url}document-requirements/"
        )


    # Helper - Verify hidden admission window

    def assert_window_hidden(self, window):

        detail_url = (
            f"{self.public_window_url}{window.pk}/"
        )

        response = self.client.get(
            self.public_window_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        returned_ids = [
            item["id"]
            for item in response.data["results"]
        ]

        self.assertNotIn(
            window.pk,
            returned_ids
        )

        protected_urls = [
            detail_url,
            f"{detail_url}offerings/",
            f"{detail_url}document-requirements/",
            f"{detail_url}notice/",
        ]

        for url in protected_urls:

            with self.subTest(url=url):

                response = self.client.get(url)

                self.assertEqual(
                    response.status_code,
                    status.HTTP_404_NOT_FOUND
                )


    # Test 1 - Public admission window list

    def test_public_window_list(self):

        response = self.client.get(
            self.public_window_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["count"],
            1
        )

        self.assertEqual(
            response.data["results"][0]["id"],
            self.window.pk
        )

        self.assertTrue(
            response.data["results"][0]["is_open"]
        )

        self.assertEqual(
            response.data["results"][0]["status"],
            "OPEN"
        )


    # Test 2 - Public admission window details

    def test_public_window_details(self):

        response = self.client.get(
            self.detail_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["id"],
            self.window.pk
        )

        self.assertEqual(
            response.data["title"],
            self.window.title
        )

        self.assertEqual(
            response.data["admission_batch_name"],
            self.batch.name
        )

        self.assertEqual(
            response.data["academic_year_name"],
            self.year.name
        )

        self.assertTrue(
            response.data["is_open"]
        )

        self.assertFalse(
            response.data["has_admission_notice"]
        )


    # Test 3 - Public window field protection

    def test_public_window_fields(self):

        response = self.client.get(
            self.detail_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        expected_fields = {
            "id",
            "title",
            "admission_batch_name",
            "academic_year_name",
            "opens_at",
            "closes_at",
            "instructions",
            "status",
            "is_open",
            "has_admission_notice",
        }

        self.assertEqual(
            set(response.data.keys()),
            expected_fields
        )


    # Test 4 - Disabled window hidden

    def test_disabled_window_hidden(self):

        self.window.is_enabled = False

        self.window.save(
            update_fields=["is_enabled"]
        )

        self.assert_window_hidden(
            self.window
        )


    # Test 5 - Window without offerings hidden

    def test_window_without_offerings_hidden(self):

        window = self.create_window(
            title="Window Without Offerings"
        )

        AdmissionWindow.objects.filter(
            pk=window.pk
        ).update(
            is_enabled=True
        )

        window.refresh_from_db()

        self.assertTrue(window.is_enabled)

        self.assert_window_hidden(window)


    # Test 6 - Window with only inactive offerings hidden

    def test_only_inactive_offerings_hidden(self):

        AdmissionOffering.objects.filter(
            admission_window=self.window
        ).update(
            is_active=False
        )

        self.assert_window_hidden(
            self.window
        )


    # Test 7 - Inactive admission batch

    def test_inactive_batch_hides_window(self):

        self.batch.is_active = False

        self.batch.save(
            update_fields=["is_active"]
        )

        self.assert_window_hidden(
            self.window
        )


    # Test 8 - Inactive academic year

    def test_inactive_year_hides_window(self):

        self.year.is_active = False

        self.year.save(
            update_fields=["is_active"]
        )

        self.assert_window_hidden(
            self.window
        )


    # Test 9 - Inactive research discipline

    def test_inactive_discipline_hides_window(self):

        self.discipline.is_active = False

        self.discipline.save(
            update_fields=["is_active"]
        )

        self.assert_window_hidden(
            self.window
        )


    # Test 10 - Removed department relationships

    def test_removed_department_relationships(self):

        self.discipline.departments.clear()

        self.assert_window_hidden(
            self.window
        )


    # Test 11 - Public offering list

    def test_public_offering_list(self):

        response = self.client.get(
            self.offerings_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["count"],
            3
        )

        returned_ids = [
            item["id"]
            for item in response.data["results"]
        ]

        self.assertCountEqual(
            returned_ids,
            [
                self.full_time.pk,
                self.part_time.pk,
                self.second_offering.pk,
            ]
        )

        for offering in response.data["results"]:

            self.assertTrue(
                offering["is_available"]
            )


    # Test 12 - Public offering field protection

    def test_public_offering_fields(self):

        response = self.client.get(
            self.offerings_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["count"],
            3
        )

        expected_fields = {
            "id",
            "department",
            "department_name",
            "department_code",
            "research_discipline",
            "research_discipline_name",
            "research_discipline_code",
            "study_mode",
            "study_mode_display",
            "is_available",
        }

        for offering in response.data["results"]:

            self.assertEqual(
                set(offering.keys()),
                expected_fields
            )


    # Test 13 - Full-time offering filtering

    def test_full_time_offering_filter(self):

        response = self.client.get(
            self.offerings_url,
            {
                "study_mode": "FULL_TIME"
            }
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["count"],
            2
        )

        returned_ids = [
            item["id"]
            for item in response.data["results"]
        ]

        self.assertCountEqual(
            returned_ids,
            [
                self.full_time.pk,
                self.second_offering.pk,
            ]
        )


    # Test 14 - Part-time offering filtering

    def test_part_time_offering_filter(self):

        response = self.client.get(
            self.offerings_url,
            {
                "study_mode": "PART_TIME"
            }
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["count"],
            1
        )

        self.assertEqual(
            response.data["results"][0]["id"],
            self.part_time.pk
        )


    # Test 15 - Department filtering

    def test_department_filter(self):

        tests = [
            (
                self.department.pk,
                [self.full_time.pk, self.part_time.pk]
            ),
            (
                self.second_department.pk,
                [self.second_offering.pk]
            ),
        ]

        for department_id, expected_ids in tests:

            with self.subTest(
                department=department_id
            ):

                response = self.client.get(
                    self.offerings_url,
                    {
                        "department": department_id
                    }
                )

                self.assertEqual(
                    response.status_code,
                    status.HTTP_200_OK
                )

                self.assertEqual(
                    response.data["count"],
                    len(expected_ids)
                )

                returned_ids = [
                    item["id"]
                    for item in response.data["results"]
                ]

                self.assertCountEqual(
                    returned_ids,
                    expected_ids
                )


    # Test 16 - Research discipline filtering

    def test_research_discipline_filter(self):

        response = self.client.get(
            self.offerings_url,
            {
                "research_discipline": self.discipline.pk
            }
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["count"],
            3
        )

        response = self.client.get(
            self.offerings_url,
            {
                "research_discipline": self.other_discipline.pk
            }
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["count"],
            0
        )


    # Test 17 - Combined offering filters

    def test_combined_offering_filters(self):

        response = self.client.get(
            self.offerings_url,
            {
                "department": self.department.pk,
                "research_discipline": self.discipline.pk,
                "study_mode": "PART_TIME",
            }
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["count"],
            1
        )

        self.assertEqual(
            response.data["results"][0]["id"],
            self.part_time.pk
        )


    # Test 18 - Invalid offering filters

    def test_invalid_offering_filters(self):

        invalid_filters = [
            {"study_mode": "ONLINE"},
            {"study_mode": "INVALID"},
            {"department": "abc"},
            {"department": "-1"},
            {"department": "0"},
            {"department": "9223372036854775808"},
            {"research_discipline": "abc"},
            {"research_discipline": "-1"},
            {"research_discipline": "0"},
            {"research_discipline": "9223372036854775808"},
        ]

        for filters in invalid_filters:

            with self.subTest(filters=filters):

                response = self.client.get(
                    self.offerings_url,
                    filters
                )

                self.assertEqual(
                    response.status_code,
                    status.HTTP_400_BAD_REQUEST,
                    response.data
                )


    # Test 19 - Inactive offering excluded

    def test_inactive_offering_excluded(self):

        self.second_offering.is_active = False

        self.second_offering.save(
            update_fields=["is_active"]
        )

        response = self.client.get(
            self.offerings_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["count"],
            2
        )

        returned_ids = [
            item["id"]
            for item in response.data["results"]
        ]

        self.assertCountEqual(
            returned_ids,
            [
                self.full_time.pk,
                self.part_time.pk,
            ]
        )


    # Test 20 - Inactive department offerings excluded

    def test_inactive_department_offerings_excluded(self):

        self.department.is_active = False

        self.department.save(
            update_fields=["is_active"]
        )

        response = self.client.get(
            self.offerings_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["count"],
            1
        )

        self.assertEqual(
            response.data["results"][0]["id"],
            self.second_offering.pk
        )


    # Test 21 - Public document list

    def test_public_document_list(self):

        response = self.client.get(
            self.documents_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["count"],
            3
        )

        returned_ids = [
            item["id"]
            for item in response.data["results"]
        ]

        self.assertEqual(
            returned_ids,
            [
                self.common_document.pk,
                self.full_time_document.pk,
                self.part_time_document.pk,
            ]
        )


    # Test 22 - Public document field protection

    def test_public_document_fields(self):

        response = self.client.get(
            self.documents_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["count"],
            3
        )

        expected_fields = {
            "id",
            "name",
            "description",
            "is_required",
            "applicable_to",
            "applicable_to_display",
            "allowed_extensions",
            "max_size_mb",
            "max_size_bytes",
            "display_order",
        }

        for document in response.data["results"]:

            self.assertEqual(
                set(document.keys()),
                expected_fields
            )


    # Test 23 - Full-time applicant documents

    def test_full_time_document_filter(self):

        response = self.client.get(
            self.documents_url,
            {
                "study_mode": "FULL_TIME"
            }
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["count"],
            2
        )

        returned_ids = [
            item["id"]
            for item in response.data["results"]
        ]

        self.assertCountEqual(
            returned_ids,
            [
                self.common_document.pk,
                self.full_time_document.pk,
            ]
        )

        required_count = sum(
            item["is_required"]
            for item in response.data["results"]
        )

        self.assertEqual(required_count, 1)


    # Test 24 - Part-time applicant documents

    def test_part_time_document_filter(self):

        response = self.client.get(
            self.documents_url,
            {
                "study_mode": "PART_TIME"
            }
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["count"],
            2
        )

        returned_ids = [
            item["id"]
            for item in response.data["results"]
        ]

        self.assertCountEqual(
            returned_ids,
            [
                self.common_document.pk,
                self.part_time_document.pk,
            ]
        )

        required_count = sum(
            item["is_required"]
            for item in response.data["results"]
        )

        self.assertEqual(required_count, 2)


    # Test 25 - Invalid document study mode

    def test_invalid_document_study_mode(self):

        invalid_modes = [
            "ONLINE",
            "INVALID",
            "DISTANCE",
        ]

        for mode in invalid_modes:

            with self.subTest(mode=mode):

                response = self.client.get(
                    self.documents_url,
                    {
                        "study_mode": mode
                    }
                )

                self.assertEqual(
                    response.status_code,
                    status.HTTP_400_BAD_REQUEST,
                    response.data
                )


    # Test 26 - Documents for unavailable study mode

    def test_unavailable_document_study_mode(self):

        self.part_time.is_active = False

        self.part_time.save(
            update_fields=["is_active"]
        )

        response = self.client.get(
            self.documents_url,
            {
                "study_mode": "PART_TIME"
            }
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
            response.data
        )

        response = self.client.get(
            self.documents_url,
            {
                "study_mode": "FULL_TIME"
            }
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["count"],
            2
        )


    # Test 27 - Inactive document excluded

    def test_inactive_public_document_excluded(self):

        self.common_document.is_active = False

        self.common_document.save(
            update_fields=["is_active"]
        )

        response = self.client.get(
            self.documents_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["count"],
            2
        )

        returned_ids = [
            item["id"]
            for item in response.data["results"]
        ]

        self.assertCountEqual(
            returned_ids,
            [
                self.full_time_document.pk,
                self.part_time_document.pk,
            ]
        )


    # Test 28 - Prevent cross-window data exposure

    def test_cross_window_data_isolation(self):

        second_window = self.create_published_window(
            title="Second Published Admission",
            admission_batch=self.second_batch
        )

        second_document = self.create_document(
            second_window,
            name="Second Window Certificate"
        )

        second_offering = AdmissionOffering.objects.get(
            admission_window=second_window
        )

        offering_response = self.client.get(
            self.offerings_url
        )

        document_response = self.client.get(
            self.documents_url
        )

        self.assertEqual(
            offering_response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            document_response.status_code,
            status.HTTP_200_OK
        )

        offering_ids = [
            item["id"]
            for item in offering_response.data["results"]
        ]

        document_ids = [
            item["id"]
            for item in document_response.data["results"]
        ]

        self.assertNotIn(
            second_offering.pk,
            offering_ids
        )

        self.assertNotIn(
            second_document.pk,
            document_ids
        )

        self.assertEqual(
            offering_response.data["count"],
            3
        )

        self.assertEqual(
            document_response.data["count"],
            3
        )


class AdmissionNoticeTests(AdmissionTestBase):

    def setUp(self):

        super().setUp()

        self.authenticate("central")

        self.window = self.create_published_window()

        self.detail_url = (
            f"{self.window_url}{self.window.pk}/"
        )

        self.admin_notice_url = (
            f"{self.detail_url}notice/"
        )

        self.public_detail_url = (
            f"{self.public_window_url}{self.window.pk}/"
        )

        self.public_notice_url = (
            f"{self.public_detail_url}notice/"
        )

        self.pdf_content = self.build_pdf()

        self.original_filename = (
            "internal_admission_notice.pdf"
        )


    # Helper - Generate a small PDF in memory

    def build_pdf(self):

        content = (
            b"BT /F1 12 Tf 72 720 Td "
            b"(Test Admission Notice) Tj ET"
        )

        objects = [
            b"<< /Type /Catalog /Pages 2 0 R >>",

            b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",

            (
                b"<< /Type /Page /Parent 2 0 R "
                b"/MediaBox [0 0 612 792] "
                b"/Resources << /Font << /F1 4 0 R >> >> "
                b"/Contents 5 0 R >>"
            ),

            (
                b"<< /Type /Font /Subtype /Type1 "
                b"/BaseFont /Helvetica >>"
            ),

            (
                f"<< /Length {len(content)} >>\n".encode()
                + b"stream\n"
                + content
                + b"\nendstream"
            ),
        ]

        pdf = bytearray(b"%PDF-1.4\n")

        offsets = []

        for number, obj in enumerate(objects, start=1):

            offsets.append(len(pdf))

            pdf.extend(
                f"{number} 0 obj\n".encode()
            )

            pdf.extend(obj)

            pdf.extend(b"\nendobj\n")

        xref_offset = len(pdf)

        pdf.extend(
            f"xref\n0 {len(objects) + 1}\n".encode()
        )

        pdf.extend(b"0000000000 65535 f \n")

        for offset in offsets:

            pdf.extend(
                f"{offset:010d} 00000 n \n".encode()
            )

        pdf.extend(
            (
                f"trailer\n"
                f"<< /Size {len(objects) + 1} "
                f"/Root 1 0 R >>\n"
                f"startxref\n"
                f"{xref_offset}\n"
                f"%%EOF\n"
            ).encode()
        )

        return bytes(pdf)


    # Helper - Create uploaded file

    def make_upload(
        self,
        filename=None,
        content=None,
        content_type="application/pdf"
    ):

        if filename is None:
            filename = self.original_filename

        if content is None:
            content = self.pdf_content

        return SimpleUploadedFile(
            name=filename,
            content=content,
            content_type=content_type
        )


    # Helper - Upload through management API

    def upload_notice(self, **kwargs):

        return self.client.patch(
            self.detail_url,
            {
                "admission_notice": self.make_upload(
                    **kwargs
                )
            },
            format="multipart"
        )


    # Helper - Assign notice directly to test storage

    def assign_notice(self):

        self.window.admission_notice.save(
            self.original_filename,
            ContentFile(self.pdf_content),
            save=True
        )

        self.window.refresh_from_db()

        self.assertTrue(
            self.window.admission_notice.storage.exists(
                self.window.admission_notice.name
            )
        )


    # Helper - Read streaming download safely

    def read_download(self, response):

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertTrue(response.streaming)

        try:

            return b"".join(
                response.streaming_content
            )

        finally:

            response.close()


    # Test 1 - Valid PDF upload

    def test_valid_pdf_upload(self):

        response = self.upload_notice()

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
            response.data
        )

        self.assertTrue(
            response.data["has_admission_notice"]
        )

        self.assertNotIn(
            "admission_notice",
            response.data
        )

        self.window.refresh_from_db()

        self.assertTrue(
            self.window.admission_notice.name
        )

        self.assertTrue(
            self.window.admission_notice.storage.exists(
                self.window.admission_notice.name
            )
        )


    # Test 2 - Uploaded PDF integrity

    def test_uploaded_pdf_integrity(self):

        response = self.upload_notice()

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
            response.data
        )

        self.window.refresh_from_db()

        notice = self.window.admission_notice

        with notice.storage.open(
            notice.name,
            "rb"
        ) as file_handle:

            stored_content = file_handle.read()

        self.assertEqual(
            stored_content,
            self.pdf_content
        )


    # Test 3 - Upload audit information

    def test_pdf_upload_audit_fields(self):

        original_creator = self.window.created_by

        original_opening = self.window.opens_at

        original_closing = self.window.closes_at

        response = self.upload_notice()

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
            response.data
        )

        self.window.refresh_from_db()

        self.assertEqual(
            self.window.created_by,
            original_creator
        )

        self.assertEqual(
            self.window.updated_by,
            self.users["central"]
        )

        self.assertEqual(
            self.window.opens_at,
            original_opening
        )

        self.assertEqual(
            self.window.closes_at,
            original_closing
        )

        self.assertTrue(self.window.is_enabled)


    # Test 4 - Invalid file extensions

    def test_invalid_notice_extensions(self):

        filenames = [
            "notice.txt",
            "notice.jpg",
            "notice.jpeg",
            "notice.png",
            "notice.docx",
            "notice.zip",
            "notice",
            "notice.pdf.txt",
        ]

        for filename in filenames:

            with self.subTest(filename=filename):

                response = self.upload_notice(
                    filename=filename
                )

                self.assertEqual(
                    response.status_code,
                    status.HTTP_400_BAD_REQUEST,
                    response.data
                )

                self.assertIn(
                    "admission_notice",
                    response.data
                )

                self.window.refresh_from_db()

                self.assertFalse(
                    self.window.admission_notice
                )


    # Test 5 - Invalid PDF signature

    def test_invalid_pdf_signature(self):

        response = self.upload_notice(
            filename="invalid.pdf",
            content=b"This is a plain text document."
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
            response.data
        )

        self.assertIn(
            "admission_notice",
            response.data
        )

        self.window.refresh_from_db()

        self.assertFalse(
            self.window.admission_notice
        )


    # Test 6 - Empty PDF rejection

    def test_empty_pdf_rejected(self):

        response = self.upload_notice(
            filename="empty.pdf",
            content=b""
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
            response.data
        )

        self.assertIn(
            "admission_notice",
            response.data
        )

        self.window.refresh_from_db()

        self.assertFalse(
            self.window.admission_notice
        )


    # Test 7 - PDF exceeding 10 MB

    def test_oversized_pdf_rejected(self):

        oversized_content = (
            b"%PDF-1.4\n"
            + b"A" * (10 * 1024 * 1024)
        )

        response = self.upload_notice(
            filename="oversized.pdf",
            content=oversized_content
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
            response.data
        )

        self.assertIn(
            "admission_notice",
            response.data
        )

        self.window.refresh_from_db()

        self.assertFalse(
            self.window.admission_notice
        )


    # Test 8 - Anonymous upload rejected

    def test_anonymous_notice_upload(self):

        self.clear_authentication()

        response = self.upload_notice()

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

        self.window.refresh_from_db()

        self.assertFalse(
            self.window.admission_notice
        )


    # Test 9 - Restricted users cannot upload

    def test_restricted_notice_upload(self):

        for username in self.restricted_users:

            with self.subTest(username=username):

                self.authenticate(username)

                response = self.upload_notice()

                self.assertEqual(
                    response.status_code,
                    status.HTTP_403_FORBIDDEN
                )

                self.window.refresh_from_db()

                self.assertFalse(
                    self.window.admission_notice
                )


    # Test 10 - Rejected upload preserves existing PDF

    def test_rejected_upload_preserves_original(self):

        self.assign_notice()

        original_name = (
            self.window.admission_notice.name
        )

        response = self.upload_notice(
            filename="replacement.pdf",
            content=b"Invalid replacement content"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.window.refresh_from_db()

        self.assertEqual(
            self.window.admission_notice.name,
            original_name
        )

        notice = self.window.admission_notice

        with notice.storage.open(
            notice.name,
            "rb"
        ) as file_handle:

            stored_content = file_handle.read()

        self.assertEqual(
            stored_content,
            self.pdf_content
        )


    # Test 11 - Central administrator download

    def test_administrator_notice_download(self):

        self.assign_notice()

        response = self.client.get(
            self.admin_notice_url
        )

        downloaded_content = self.read_download(
            response
        )

        self.assertEqual(
            downloaded_content,
            self.pdf_content
        )


    # Test 12 - Anonymous public download

    def test_anonymous_public_notice_download(self):

        self.assign_notice()

        self.clear_authentication()

        response = self.client.get(
            self.public_notice_url
        )

        downloaded_content = self.read_download(
            response
        )

        self.assertEqual(
            downloaded_content,
            self.pdf_content
        )


    # Test 13 - Public download for authenticated users

    def test_authenticated_public_notice_download(self):

        self.assign_notice()

        for username in self.users:

            with self.subTest(username=username):

                self.authenticate(username)

                response = self.client.get(
                    self.public_notice_url
                )

                downloaded_content = self.read_download(
                    response
                )

                self.assertEqual(
                    downloaded_content,
                    self.pdf_content
                )


    # Test 14 - Restricted management download

    def test_restricted_management_download(self):

        self.assign_notice()

        for username in self.restricted_users:

            with self.subTest(username=username):

                self.authenticate(username)

                response = self.client.get(
                    self.admin_notice_url
                )

                self.assertEqual(
                    response.status_code,
                    status.HTTP_403_FORBIDDEN
                )


    # Test 15 - Anonymous management download

    def test_anonymous_management_download(self):

        self.assign_notice()

        self.clear_authentication()

        response = self.client.get(
            self.admin_notice_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )


    # Test 16 - Download security headers

    def test_notice_download_headers(self):

        self.assign_notice()

        urls = [
            self.admin_notice_url,
            self.public_notice_url,
        ]

        for url in urls:

            with self.subTest(url=url):

                response = self.client.get(url)

                try:

                    self.assertEqual(
                        response.status_code,
                        status.HTTP_200_OK
                    )

                    self.assertEqual(
                        response["Content-Type"],
                        "application/pdf"
                    )

                    self.assertEqual(
                        response["X-Content-Type-Options"],
                        "nosniff"
                    )

                    cache_control = (
                        response["Cache-Control"].lower()
                    )

                    self.assertIn(
                        "private",
                        cache_control
                    )

                    self.assertIn(
                        "no-store",
                        cache_control
                    )

                    self.assertIn(
                        "attachment",
                        response["Content-Disposition"]
                    )

                finally:

                    response.close()


    # Test 17 - Controlled download filename

    def test_controlled_notice_filename(self):

        self.assign_notice()

        self.clear_authentication()

        response = self.client.get(
            self.public_notice_url
        )

        try:

            self.assertEqual(
                response.status_code,
                status.HTTP_200_OK
            )

            expected_filename = (
                f"RCSS_Admission_Notice_"
                f"{self.window.pk}.pdf"
            )

            disposition = response[
                "Content-Disposition"
            ]

            self.assertIn(
                expected_filename,
                disposition
            )

            self.assertNotIn(
                self.original_filename,
                disposition
            )

            self.assertNotIn(
                "admissions/notices/",
                disposition
            )

        finally:

            response.close()


    # Test 18 - Missing admission notice reference

    def test_missing_notice_reference(self):

        urls = [
            self.admin_notice_url,
            self.public_notice_url,
        ]

        for url in urls:

            with self.subTest(url=url):

                response = self.client.get(url)

                self.assertEqual(
                    response.status_code,
                    status.HTTP_404_NOT_FOUND
                )


    # Test 19 - Missing physical PDF

    def test_missing_physical_pdf(self):

        self.assign_notice()

        notice = self.window.admission_notice

        notice.storage.delete(notice.name)

        self.assertFalse(
            notice.storage.exists(notice.name)
        )

        urls = [
            self.admin_notice_url,
            self.public_notice_url,
        ]

        for url in urls:

            with self.subTest(url=url):

                response = self.client.get(url)

                self.assertEqual(
                    response.status_code,
                    status.HTTP_404_NOT_FOUND
                )


    # Test 20 - Disabled admission notice protection

    def test_disabled_window_notice_protection(self):

        self.assign_notice()

        self.window.is_enabled = False

        self.window.save(
            update_fields=["is_enabled"]
        )

        self.clear_authentication()

        response = self.client.get(
            self.public_notice_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )

        self.authenticate("central")

        response = self.client.get(
            self.admin_notice_url
        )

        downloaded_content = self.read_download(
            response
        )

        self.assertEqual(
            downloaded_content,
            self.pdf_content
        )


    # Test 21 - Direct media access blocked

    def test_direct_media_access_blocked(self):

        self.assign_notice()

        self.clear_authentication()

        direct_url = (
            f"/media/{self.window.admission_notice.name}"
        )

        response = self.client.get(
            direct_url
        )

        try:

            self.assertEqual(
                response.status_code,
                status.HTTP_404_NOT_FOUND
            )

        finally:

            response.close()


    # Test 22 - Storage path excluded from API responses

    def test_notice_storage_path_protection(self):

        self.assign_notice()

        urls = [
            self.detail_url,
            self.public_detail_url,
        ]

        for url in urls:

            with self.subTest(url=url):

                response = self.client.get(url)

                self.assertEqual(
                    response.status_code,
                    status.HTTP_200_OK
                )

                self.assertTrue(
                    response.data["has_admission_notice"]
                )

                self.assertNotIn(
                    "admission_notice",
                    response.data
                )

                self.assertNotIn(
                    self.window.admission_notice.name,
                    str(response.data)
                )

                self.assertNotIn(
                    self.original_filename,
                    str(response.data)
                )


    # Test 23 - Invalid stored PDF signature

    def test_invalid_stored_pdf_signature(self):

        self.window.admission_notice.save(
            "corrupted.pdf",
            ContentFile(
                b"Corrupted admission notice."
            ),
            save=True
        )

        urls = [
            self.admin_notice_url,
            self.public_notice_url,
        ]

        for url in urls:

            with self.subTest(url=url):

                response = self.client.get(url)

                try:

                    self.assertEqual(
                        response.status_code,
                        status.HTTP_404_NOT_FOUND
                    )

                finally:

                    response.close()


    # Test 24 - Unexpected storage directory protection

    def test_unexpected_notice_storage_directory(self):

        storage = self.window.admission_notice.storage

        unexpected_name = storage.save(
            "private/applications/unexpected_notice.pdf",
            ContentFile(self.pdf_content)
        )

        self.assertTrue(
            storage.exists(unexpected_name)
        )

        AdmissionWindow.objects.filter(
            pk=self.window.pk
        ).update(
            admission_notice=unexpected_name
        )

        self.window.refresh_from_db()

        urls = [
            self.admin_notice_url,
            self.public_notice_url,
        ]

        for url in urls:

            with self.subTest(url=url):

                response = self.client.get(url)

                try:

                    self.assertEqual(
                        response.status_code,
                        status.HTTP_404_NOT_FOUND
                    )

                finally:

                    response.close()

class AdmissionLifecycleTests(AdmissionTestBase):

    def setUp(self):

        super().setUp()

        self.clear_authentication()

        self.window = self.create_published_window()

        self.offering = AdmissionOffering.objects.get(
            admission_window=self.window
        )

        self.document = self.create_document(
            self.window
        )

        self.detail_url = (
            f"{self.public_window_url}{self.window.pk}/"
        )

        self.offerings_url = (
            f"{self.detail_url}offerings/"
        )

        self.documents_url = (
            f"{self.detail_url}document-requirements/"
        )

        self.opening = self.window.opens_at

        self.closing = self.window.closes_at

        self.one_microsecond = timedelta(
            microseconds=1
        )


    # Helper - Verify lifecycle state across model and API

    def assert_lifecycle_state(
        self,
        current_time,
        expected_status,
        expected_open
    ):

        with patch(
            "django.utils.timezone.now",
            return_value=current_time
        ):

            self.window.refresh_from_db()

            self.offering.refresh_from_db()

            # Admission window model

            self.assertEqual(
                self.window.status,
                expected_status
            )

            self.assertEqual(
                self.window.is_open,
                expected_open
            )

            # Admission offering model

            self.assertEqual(
                self.offering.is_available,
                expected_open
            )

            # Public admission details

            response = self.client.get(
                self.detail_url
            )

            self.assertEqual(
                response.status_code,
                status.HTTP_200_OK
            )

            self.assertEqual(
                response.data["status"],
                expected_status
            )

            self.assertEqual(
                response.data["is_open"],
                expected_open
            )

            # Public offering availability

            offering_response = self.client.get(
                self.offerings_url
            )

            self.assertEqual(
                offering_response.status_code,
                status.HTTP_200_OK
            )

            self.assertEqual(
                offering_response.data["count"],
                1
            )

            self.assertEqual(
                offering_response.data["results"][0][
                    "is_available"
                ],
                expected_open
            )

            # Published document requirements remain visible

            document_response = self.client.get(
                self.documents_url
            )

            self.assertEqual(
                document_response.status_code,
                status.HTTP_200_OK
            )

            self.assertEqual(
                document_response.data["count"],
                1
            )


    # Test 1 - Before opening date

    def test_upcoming_admission_window(self):

        current_time = (
            self.opening - timedelta(days=10)
        )

        self.assert_lifecycle_state(
            current_time,
            "UPCOMING",
            False
        )


    # Test 2 - One microsecond before opening

    def test_immediately_before_opening(self):

        current_time = (
            self.opening - self.one_microsecond
        )

        self.assert_lifecycle_state(
            current_time,
            "UPCOMING",
            False
        )


    # Test 3 - Exactly at opening time

    def test_exact_opening_time(self):

        self.assert_lifecycle_state(
            self.opening,
            "OPEN",
            True
        )


    # Test 4 - One microsecond after opening

    def test_immediately_after_opening(self):

        current_time = (
            self.opening + self.one_microsecond
        )

        self.assert_lifecycle_state(
            current_time,
            "OPEN",
            True
        )


    # Test 5 - Middle of admission period

    def test_during_admission_period(self):

        current_time = (
            self.opening
            + (self.closing - self.opening) / 2
        )

        self.assert_lifecycle_state(
            current_time,
            "OPEN",
            True
        )


    # Test 6 - One microsecond before closing

    def test_immediately_before_closing(self):

        current_time = (
            self.closing - self.one_microsecond
        )

        self.assert_lifecycle_state(
            current_time,
            "OPEN",
            True
        )


    # Test 7 - Exactly at closing time

    def test_exact_closing_time(self):

        self.assert_lifecycle_state(
            self.closing,
            "CLOSED",
            False
        )


    # Test 8 - One microsecond after closing

    def test_immediately_after_closing(self):

        current_time = (
            self.closing + self.one_microsecond
        )

        self.assert_lifecycle_state(
            current_time,
            "CLOSED",
            False
        )


    # Test 9 - Long after admission deadline

    def test_after_admission_deadline(self):

        current_time = (
            self.closing + timedelta(days=365)
        )

        self.assert_lifecycle_state(
            current_time,
            "CLOSED",
            False
        )


    # Test 10 - Disabled status overrides date calculations

    def test_disabled_status_precedence(self):

        self.window.is_enabled = False

        self.window.save(
            update_fields=["is_enabled"]
        )

        times = [
            self.opening - timedelta(days=1),
            self.opening,
            self.now,
            self.closing,
            self.closing + timedelta(days=1),
        ]

        for current_time in times:

            with self.subTest(current_time=current_time):

                with patch(
                    "django.utils.timezone.now",
                    return_value=current_time
                ):

                    self.window.refresh_from_db()

                    self.offering.refresh_from_db()

                    self.assertEqual(
                        self.window.status,
                        "DISABLED"
                    )

                    self.assertFalse(
                        self.window.is_open
                    )

                    self.assertFalse(
                        self.offering.is_available
                    )

                    response = self.client.get(
                        self.detail_url
                    )

                    self.assertEqual(
                        response.status_code,
                        status.HTTP_404_NOT_FOUND
                    )


    # Test 11 - Inactive admission batch

    def test_inactive_batch_disables_admission(self):

        self.batch.is_active = False

        self.batch.save(
            update_fields=["is_active"]
        )

        self.window.refresh_from_db()

        self.offering.refresh_from_db()

        self.assertEqual(
            self.window.status,
            "DISABLED"
        )

        self.assertFalse(self.window.is_open)

        self.assertFalse(self.offering.is_available)

        response = self.client.get(
            self.detail_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )


    # Test 12 - Inactive academic year

    def test_inactive_year_disables_admission(self):

        self.year.is_active = False

        self.year.save(
            update_fields=["is_active"]
        )

        self.window.refresh_from_db()

        self.offering.refresh_from_db()

        self.assertEqual(
            self.window.status,
            "DISABLED"
        )

        self.assertFalse(self.window.is_open)

        self.assertFalse(self.offering.is_available)

        response = self.client.get(
            self.detail_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )


    # Test 13 - Automatic lifecycle transitions

    def test_automatic_status_transitions(self):

        transitions = [
            (
                self.opening - timedelta(days=1),
                "UPCOMING",
                False
            ),
            (
                self.opening,
                "OPEN",
                True
            ),
            (
                self.closing,
                "CLOSED",
                False
            ),
        ]

        original_updated_at = (
            self.window.updated_at
        )

        for current_time, expected_status, expected_open in transitions:

            with self.subTest(
                expected_status=expected_status
            ):

                self.assert_lifecycle_state(
                    current_time,
                    expected_status,
                    expected_open
                )

        self.window.refresh_from_db()

        self.assertEqual(
            self.window.updated_at,
            original_updated_at
        )

        self.assertTrue(
            self.window.is_enabled
        )


    # Test 14 - Deadline extension reopens admission

    def test_deadline_extension(self):

        current_time = (
            self.closing + timedelta(days=1)
        )

        with patch(
            "django.utils.timezone.now",
            return_value=current_time
        ):

            self.assertEqual(
                self.window.status,
                "CLOSED"
            )

            self.assertFalse(
                self.window.is_open
            )

            self.window.closes_at = (
                current_time + timedelta(days=7)
            )

            self.window.save(
                update_fields=["closes_at"]
            )

            self.window.refresh_from_db()

            self.offering.refresh_from_db()

            self.assertEqual(
                self.window.status,
                "OPEN"
            )

            self.assertTrue(self.window.is_open)

            self.assertTrue(
                self.offering.is_available
            )

            response = self.client.get(
                self.detail_url
            )

            self.assertEqual(
                response.status_code,
                status.HTTP_200_OK
            )

            self.assertEqual(
                response.data["status"],
                "OPEN"
            )

            self.assertTrue(
                response.data["is_open"]
            )


    # Test 15 - Rescheduling opening date

    def test_reschedule_opening_date(self):

        self.assertTrue(
            self.window.is_open
        )

        self.window.opens_at = (
            self.now + timedelta(days=5)
        )

        self.window.save(
            update_fields=["opens_at"]
        )

        self.window.refresh_from_db()

        self.offering.refresh_from_db()

        self.assertEqual(
            self.window.status,
            "UPCOMING"
        )

        self.assertFalse(self.window.is_open)

        self.assertFalse(
            self.offering.is_available
        )

        response = self.client.get(
            self.detail_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["status"],
            "UPCOMING"
        )


    # Test 16 - Admission withdrawal and restoration

    def test_withdraw_and_restore_admission(self):

        original_opening = self.window.opens_at

        original_closing = self.window.closes_at

        original_offering_id = self.offering.pk

        original_document_id = self.document.pk

        self.authenticate("central")

        management_url = (
            f"{self.window_url}{self.window.pk}/"
        )

        # Withdraw admission

        response = self.client.patch(
            management_url,
            {
                "is_enabled": False
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
            response.data
        )

        self.assertEqual(
            response.data["status"],
            "DISABLED"
        )

        self.clear_authentication()

        response = self.client.get(
            self.detail_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )

        # Restore admission

        self.authenticate("central")

        response = self.client.patch(
            management_url,
            {
                "is_enabled": True
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
            response.data
        )

        self.assertEqual(
            response.data["status"],
            "OPEN"
        )

        self.clear_authentication()

        response = self.client.get(
            self.detail_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.window.refresh_from_db()

        self.offering.refresh_from_db()

        self.document.refresh_from_db()

        self.assertEqual(
            self.window.opens_at,
            original_opening
        )

        self.assertEqual(
            self.window.closes_at,
            original_closing
        )

        self.assertEqual(
            self.offering.pk,
            original_offering_id
        )

        self.assertEqual(
            self.document.pk,
            original_document_id
        )

        self.assertTrue(self.offering.is_active)

        self.assertTrue(self.offering.is_available)

        self.assertTrue(self.document.is_active)


    # Test 17 - Academic batch restoration

    def test_admission_batch_restoration(self):

        self.batch.is_active = False

        self.batch.save(
            update_fields=["is_active"]
        )

        self.window.refresh_from_db()

        self.assertEqual(
            self.window.status,
            "DISABLED"
        )

        self.batch.is_active = True

        self.batch.save(
            update_fields=["is_active"]
        )

        self.window.refresh_from_db()

        self.offering.refresh_from_db()

        self.assertEqual(
            self.window.status,
            "OPEN"
        )

        self.assertTrue(self.window.is_open)

        self.assertTrue(
            self.offering.is_available
        )

        response = self.client.get(
            self.detail_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )


    # Test 18 - Academic year restoration

    def test_academic_year_restoration(self):

        self.year.is_active = False

        self.year.save(
            update_fields=["is_active"]
        )

        self.window.refresh_from_db()

        self.assertEqual(
            self.window.status,
            "DISABLED"
        )

        self.year.is_active = True

        self.year.save(
            update_fields=["is_active"]
        )

        self.window.refresh_from_db()

        self.offering.refresh_from_db()

        self.assertEqual(
            self.window.status,
            "OPEN"
        )

        self.assertTrue(self.window.is_open)

        self.assertTrue(
            self.offering.is_available
        )

        response = self.client.get(
            self.detail_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )


    # Test 19 - Timezone-aware admission dates

    def test_timezone_aware_admission_dates(self):

        self.window.refresh_from_db()

        self.assertTrue(
            timezone.is_aware(
                self.window.opens_at
            )
        )

        self.assertTrue(
            timezone.is_aware(
                self.window.closes_at
            )
        )

        self.assertLess(
            self.window.opens_at,
            self.window.closes_at
        )


    # Test 20 - Equivalent timezone representations

    def test_timezone_conversion_consistency(self):

        local_opening = timezone.localtime(
            self.opening
        )

        local_closing = timezone.localtime(
            self.closing
        )

        self.assertEqual(
            local_opening,
            self.opening
        )

        self.assertEqual(
            local_closing,
            self.closing
        )

        self.assert_lifecycle_state(
            local_opening,
            "OPEN",
            True
        )

        self.assert_lifecycle_state(
            local_closing,
            "CLOSED",
            False
        )


class AdmissionQueryTests(AdmissionTestBase):

    def setUp(self):

        super().setUp()

        self.clear_authentication()

        self.first_window = self.create_published_window(
            title="Commerce PhD Admissions"
        )

        self.second_window = self.create_published_window(
            title="Management PhD Admissions",
            admission_batch=self.second_batch
        )

        self.disabled_window = self.create_window(
            title="Unpublished PhD Admissions"
        )

        self.offerings_url = (
            f"{self.public_window_url}"
            f"{self.first_window.pk}/offerings/"
        )

        self.documents_url = (
            f"{self.public_window_url}"
            f"{self.first_window.pk}/document-requirements/"
        )


    # Helper - Retrieve a successful paginated response

    def get_results(self, url, params=None):

        response = self.client.get(
            url,
            params or {}
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
            response.data
        )

        self.assertTrue(
            {
                "count",
                "next",
                "previous",
                "results",
            }.issubset(response.data.keys())
        )

        return response.data


    # Helper - Extract returned record IDs

    def result_ids(self, data):

        return [
            item["id"]
            for item in data["results"]
        ]


    # Test 1 - Public admission window ordering

    def test_public_window_ordering(self):

        older_window = self.create_published_window(
            title="Older PhD Admissions",
            opens_at=self.opens_at - timedelta(days=5)
        )

        data = self.get_results(
            self.public_window_url
        )

        self.assertEqual(data["count"], 3)

        self.assertEqual(
            self.result_ids(data),
            [
                self.second_window.pk,
                self.first_window.pk,
                older_window.pk,
            ]
        )

        self.assertNotIn(
            self.disabled_window.pk,
            self.result_ids(data)
        )


    # Test 2 - Case-insensitive admission title search

    def test_public_title_search(self):

        for term in ["Commerce", "commerce", "COMMERCE"]:

            with self.subTest(search=term):

                data = self.get_results(
                    self.public_window_url,
                    {"search": term}
                )

                self.assertEqual(data["count"], 1)

                self.assertEqual(
                    self.result_ids(data),
                    [self.first_window.pk]
                )


    # Test 3 - Admission batch search

    def test_public_batch_search(self):

        tests = [
            (self.batch.name, self.first_window.pk),
            (self.second_batch.name, self.second_window.pk),
        ]

        for batch_name, expected_id in tests:

            with self.subTest(batch=batch_name):

                data = self.get_results(
                    self.public_window_url,
                    {"search": batch_name}
                )

                self.assertEqual(data["count"], 1)

                self.assertEqual(
                    self.result_ids(data),
                    [expected_id]
                )


    # Test 4 - Academic year search

    def test_public_academic_year_search(self):

        data = self.get_results(
            self.public_window_url,
            {"search": self.year.name}
        )

        self.assertEqual(data["count"], 2)

        self.assertCountEqual(
            self.result_ids(data),
            [
                self.first_window.pk,
                self.second_window.pk,
            ]
        )


    # Test 5 - Search without matching records

    def test_public_search_without_matches(self):

        data = self.get_results(
            self.public_window_url,
            {"search": "NoMatchingAdmissionXYZ"}
        )

        self.assertEqual(data["count"], 0)

        self.assertEqual(data["results"], [])

        self.assertIsNone(data["next"])

        self.assertIsNone(data["previous"])


    # Test 6 - Search cannot expose disabled windows

    def test_search_protects_disabled_windows(self):

        data = self.get_results(
            self.public_window_url,
            {"search": self.disabled_window.title}
        )

        self.assertEqual(data["count"], 0)

        self.assertEqual(data["results"], [])


    # Test 7 - Default public pagination size

    def test_default_public_pagination(self):

        for index in range(20):

            self.create_published_window(
                title=f"Pagination Window {index:02d}"
            )

        first_page = self.get_results(
            self.public_window_url
        )

        self.assertEqual(first_page["count"], 22)

        self.assertEqual(
            len(first_page["results"]),
            20
        )

        self.assertIsNotNone(first_page["next"])

        self.assertIsNone(first_page["previous"])

        second_page = self.get_results(
            self.public_window_url,
            {"page": 2}
        )

        self.assertEqual(second_page["count"], 22)

        self.assertEqual(
            len(second_page["results"]),
            2
        )

        self.assertIsNone(second_page["next"])

        self.assertIsNotNone(
            second_page["previous"]
        )

        first_ids = set(
            self.result_ids(first_page)
        )

        second_ids = set(
            self.result_ids(second_page)
        )

        self.assertFalse(
            first_ids.intersection(second_ids)
        )

        self.assertEqual(
            len(first_ids.union(second_ids)),
            22
        )


    # Test 8 - Custom page size

    def test_custom_public_page_size(self):

        first_page = self.get_results(
            self.public_window_url,
            {
                "page": 1,
                "page_size": 1,
            }
        )

        second_page = self.get_results(
            self.public_window_url,
            {
                "page": 2,
                "page_size": 1,
            }
        )

        self.assertEqual(first_page["count"], 2)

        self.assertEqual(second_page["count"], 2)

        self.assertEqual(
            self.result_ids(first_page),
            [self.second_window.pk]
        )

        self.assertEqual(
            self.result_ids(second_page),
            [self.first_window.pk]
        )

        self.assertIsNotNone(first_page["next"])

        self.assertIsNotNone(second_page["previous"])

        self.assertIsNone(second_page["next"])


    # Test 9 - Invalid and nonexistent page numbers

    def test_invalid_page_numbers(self):

        invalid_pages = [
            "abc",
            0,
            -1,
            9999,
        ]

        for page in invalid_pages:

            with self.subTest(page=page):

                response = self.client.get(
                    self.public_window_url,
                    {"page": page}
                )

                self.assertEqual(
                    response.status_code,
                    status.HTTP_404_NOT_FOUND
                )


    # Test 10 - Public offering ordering

    def test_public_offering_ordering(self):

        full_time = AdmissionOffering.objects.get(
            admission_window=self.first_window
        )

        second_department = self.create_offering(
            self.first_window,
            department=self.second_department
        )

        part_time = self.create_offering(
            self.first_window,
            study_mode=StudyMode.PART_TIME
        )

        data = self.get_results(
            self.offerings_url
        )

        self.assertEqual(data["count"], 3)

        self.assertEqual(
            self.result_ids(data),
            [
                full_time.pk,
                part_time.pk,
                second_department.pk,
            ]
        )


    # Test 11 - Filtered offering pagination

    def test_filtered_offering_pagination(self):

        full_time = AdmissionOffering.objects.get(
            admission_window=self.first_window
        )

        second_full_time = self.create_offering(
            self.first_window,
            department=self.second_department
        )

        self.create_offering(
            self.first_window,
            study_mode=StudyMode.PART_TIME
        )

        first_page = self.get_results(
            self.offerings_url,
            {
                "study_mode": "FULL_TIME",
                "page_size": 1,
                "page": 1,
            }
        )

        second_page = self.get_results(
            self.offerings_url,
            {
                "study_mode": "FULL_TIME",
                "page_size": 1,
                "page": 2,
            }
        )

        self.assertEqual(first_page["count"], 2)

        self.assertEqual(second_page["count"], 2)

        self.assertEqual(
            self.result_ids(first_page),
            [full_time.pk]
        )

        self.assertEqual(
            self.result_ids(second_page),
            [second_full_time.pk]
        )

        self.assertIn(
            "study_mode=FULL_TIME",
            first_page["next"]
        )

        self.assertIsNone(second_page["next"])


    # Test 12 - Document display ordering

    def test_document_display_ordering(self):

        last_document = self.create_document(
            self.first_window,
            name="Research Proposal",
            display_order=3
        )

        first_document = self.create_document(
            self.first_window,
            name="Passport Photograph",
            display_order=1
        )

        second_document = self.create_document(
            self.first_window,
            name="Signature",
            display_order=2
        )

        data = self.get_results(
            self.documents_url
        )

        self.assertEqual(
            self.result_ids(data),
            [
                first_document.pk,
                second_document.pk,
                last_document.pk,
            ]
        )


    # Test 13 - Documents with equal display order

    def test_equal_document_display_order(self):

        second_document = self.create_document(
            self.first_window,
            name="Z Certificate",
            display_order=1
        )

        first_document = self.create_document(
            self.first_window,
            name="A Certificate",
            display_order=1
        )

        data = self.get_results(
            self.documents_url
        )

        self.assertEqual(data["count"], 2)

        self.assertEqual(
            self.result_ids(data),
            [
                first_document.pk,
                second_document.pk,
            ]
        )


    # Test 14 - Maximum page size protection

    def test_maximum_public_page_size(self):

        for index in range(101):

            self.create_document(
                self.first_window,
                name=f"Pagination Document {index:03d}",
                display_order=index
            )

        default_page = self.get_results(
            self.documents_url
        )

        self.assertEqual(default_page["count"], 101)

        self.assertEqual(
            len(default_page["results"]),
            20
        )

        large_page = self.get_results(
            self.documents_url,
            {"page_size": 1000}
        )

        self.assertEqual(large_page["count"], 101)

        self.assertEqual(
            len(large_page["results"]),
            100
        )

        self.assertIsNotNone(large_page["next"])

        second_page = self.get_results(
            self.documents_url,
            {
                "page_size": 1000,
                "page": 2,
            }
        )

        self.assertEqual(
            len(second_page["results"]),
            1
        )

        self.assertIsNone(second_page["next"])

        self.assertFalse(
            set(self.result_ids(large_page)).intersection(
                self.result_ids(second_page)
            )
        )


    # Test 15 - Administrative admission window filters

    def test_management_window_filters(self):

        self.authenticate("central")

        tests = [
            (
                {"is_enabled": "true"},
                [
                    self.first_window.pk,
                    self.second_window.pk,
                ]
            ),
            (
                {"is_enabled": "false"},
                [self.disabled_window.pk]
            ),
            (
                {"admission_batch": self.second_batch.pk},
                [self.second_window.pk]
            ),
            (
                {
                    "academic_year": self.year.pk,
                    "is_enabled": "true",
                },
                [
                    self.first_window.pk,
                    self.second_window.pk,
                ]
            ),
        ]

        for params, expected_ids in tests:

            with self.subTest(filters=params):

                data = self.get_results(
                    self.window_url,
                    params
                )

                self.assertEqual(
                    data["count"],
                    len(expected_ids)
                )

                self.assertCountEqual(
                    self.result_ids(data),
                    expected_ids
                )


    # Test 16 - Administrative offering and document filters

    def test_management_offering_and_document_filters(self):

        self.authenticate("central")

        first_full_time = AdmissionOffering.objects.get(
            admission_window=self.first_window
        )

        second_full_time = AdmissionOffering.objects.get(
            admission_window=self.second_window
        )

        inactive_offering = self.create_offering(
            self.first_window,
            department=self.second_department,
            study_mode=StudyMode.PART_TIME,
            is_active=False
        )

        common_document = self.create_document(
            self.first_window,
            name="Mandatory Certificate"
        )

        optional_document = self.create_document(
            self.first_window,
            name="Optional Fellowship",
            applicable_to="FULL_TIME",
            is_required=False
        )

        inactive_document = self.create_document(
            self.first_window,
            name="Inactive Certificate",
            applicable_to="PART_TIME",
            is_active=False
        )

        self.create_document(
            self.second_window,
            name="Other Window Certificate"
        )

        tests = [
            (
                self.offering_url,
                {
                    "admission_window": self.first_window.pk,
                    "is_active": "true",
                },
                [first_full_time.pk]
            ),
            (
                self.offering_url,
                {"is_active": "false"},
                [inactive_offering.pk]
            ),
            (
                self.offering_url,
                {"department": self.second_department.pk},
                [inactive_offering.pk]
            ),
            (
                self.offering_url,
                {"study_mode": "FULL_TIME"},
                [
                    first_full_time.pk,
                    second_full_time.pk,
                ]
            ),
            (
                self.offering_url,
                {"research_discipline": self.discipline.pk},
                [
                    first_full_time.pk,
                    second_full_time.pk,
                    inactive_offering.pk,
                ]
            ),
            (
                self.document_url,
                {
                    "admission_window": self.first_window.pk,
                    "is_active": "true",
                },
                [
                    common_document.pk,
                    optional_document.pk,
                ]
            ),
            (
                self.document_url,
                {"is_active": "false"},
                [inactive_document.pk]
            ),
            (
                self.document_url,
                {"is_required": "false"},
                [optional_document.pk]
            ),
            (
                self.document_url,
                {"applicable_to": "FULL_TIME"},
                [optional_document.pk]
            ),
            (
                self.document_url,
                {"applicable_to": "PART_TIME"},
                [inactive_document.pk]
            ),
        ]

        for url, params, expected_ids in tests:

            with self.subTest(
                url=url,
                filters=params
            ):

                data = self.get_results(
                    url,
                    params
                )

                self.assertEqual(
                    data["count"],
                    len(expected_ids)
                )

                self.assertCountEqual(
                    self.result_ids(data),
                    expected_ids
                )