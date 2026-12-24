from datetime import date

from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group

from rest_framework import status
from rest_framework.test import APITestCase

from rest_framework_simplejwt.tokens import AccessToken

from apps.accounts.roles import (
    CENTRAL_ADMIN,
    IT_ADMIN,
    RESEARCH_GUIDE,
    SCHOLAR,
)

from .models import (
    Department,
    ResearchDiscipline,
    AcademicYear,
    AdmissionBatch,
    Regulation,
)


User = get_user_model()


class AcademicAPITests(APITestCase):

    def setUp(self):

        # Create temporary test users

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
                username=username
            )

            user.groups.add(group)

            self.users[username] = user

        # Create test department

        self.department = Department.objects.create(
            code="COM",
            name="Commerce"
        )

        # Create test research discipline

        self.discipline = ResearchDiscipline.objects.create(
            code="FIN",
            name="Finance"
        )

        self.discipline.departments.add(
            self.department
        )

        # Create test academic year

        self.year = AcademicYear.objects.create(
            name="2026-2027",
            start_date=date(2026, 6, 1),
            end_date=date(2027, 5, 31)
        )

        # Create test admission batch

        self.batch = AdmissionBatch.objects.create(
            name="July 2026",
            academic_year=self.year,
            admission_date=date(2026, 7, 1)
        )

        # Create test regulation

        self.regulation = Regulation.objects.create(
            code="REG2024",
            name="Test Regulation",
            effective_from=date(2024, 6, 1)
        )

        self.base_url = "/api/academics/"


    # JWT authentication helper

    def authenticate(self, username):

        user = self.users[username]

        token = AccessToken.for_user(user)

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {token}"
        )


    # Test 1 - Unauthenticated access

    def test_unauthenticated_access(self):

        endpoints = [
            "departments",
            "disciplines",
            "academic-years",
            "admission-batches",
            "regulations",
            "study-modes",
        ]

        for endpoint in endpoints:

            with self.subTest(endpoint=endpoint):

                response = self.client.get(
                    f"{self.base_url}{endpoint}/"
                )

                self.assertEqual(
                    response.status_code,
                    status.HTTP_401_UNAUTHORIZED
                )


    # Test 2 - Central Administrator creation

    def test_central_admin_create_department(self):

        self.authenticate("central")

        response = self.client.post(
            f"{self.base_url}departments/",
            {
                "code": "PSY",
                "name": "Psychology"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertTrue(
            Department.objects.filter(
                code="PSY"
            ).exists()
        )


    # Test 3 - Unauthorized creation

    def test_other_roles_cannot_create_department(self):

        for role in ["it", "guide", "scholar"]:

            with self.subTest(role=role):

                self.authenticate(role)

                response = self.client.post(
                    f"{self.base_url}departments/",
                    {
                        "code": "SCI",
                        "name": "Science"
                    },
                    format="json"
                )

                self.assertEqual(
                    response.status_code,
                    status.HTTP_403_FORBIDDEN
                )

        self.assertEqual(
            Department.objects.count(),
            1
        )


    # Test 4 - Duplicate department

    def test_duplicate_department(self):

        self.authenticate("central")

        response = self.client.post(
            f"{self.base_url}departments/",
            {
                "code": "COM",
                "name": "Another Department"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn("code", response.data)


    # Test 5 - Inactive department visibility

    def test_inactive_department_hidden(self):

        self.department.is_active = False
        self.department.save()

        for role in ["it", "guide", "scholar"]:

            with self.subTest(role=role):

                self.authenticate(role)

                response = self.client.get(
                    f"{self.base_url}departments/"
                )

                self.assertEqual(
                    response.status_code,
                    status.HTTP_200_OK
                )

                self.assertEqual(
                    response.data["count"],
                    0
                )


    # Test 6 - Academic year date validation

    def test_invalid_academic_year_dates(self):

        self.authenticate("central")

        response = self.client.post(
            f"{self.base_url}academic-years/",
            {
                "name": "2028-2029",
                "start_date": "2028-06-01",
                "end_date": "2027-05-31"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn("end_date", response.data)


    # Test 7 - Duplicate admission batch

    def test_duplicate_admission_batch(self):

        self.authenticate("central")

        response = self.client.post(
            f"{self.base_url}admission-batches/",
            {
                "name": "July 2026",
                "academic_year": self.year.id,
                "admission_date": "2026-07-10"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )


    # Test 8 - Same batch name in different years

    def test_batch_name_across_different_years(self):

        self.authenticate("central")

        second_year = AcademicYear.objects.create(
            name="2027-2028",
            start_date=date(2027, 6, 1),
            end_date=date(2028, 5, 31)
        )

        response = self.client.post(
            f"{self.base_url}admission-batches/",
            {
                "name": "July 2026",
                "academic_year": second_year.id,
                "admission_date": "2027-07-01"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )


    # Test 9 - Inactive academic year

    def test_inactive_year_hides_batches(self):

        self.year.is_active = False
        self.year.save()

        self.authenticate("scholar")

        response = self.client.get(
            f"{self.base_url}admission-batches/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["count"],
            0
        )

        self.assertTrue(
            AdmissionBatch.objects.filter(
                pk=self.batch.pk,
                is_active=True
            ).exists()
        )


    # Test 10 - Invalid regulation dates

    def test_invalid_regulation_dates(self):

        self.authenticate("central")

        response = self.client.patch(
            f"{self.base_url}regulations/{self.regulation.id}/",
            {
                "effective_to": "2020-01-01"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn("effective_to", response.data)


    # Test 11 - Research discipline relationship

    def test_discipline_department_relationship(self):

        self.authenticate("central")

        response = self.client.get(
            f"{self.base_url}disciplines/{self.discipline.id}/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertIn(
            self.department.id,
            response.data["departments"]
        )


    # Test 12 - Study modes

    def test_study_modes(self):

        self.authenticate("scholar")

        response = self.client.get(
            f"{self.base_url}study-modes/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data,
            [
                {
                    "value": "FULL_TIME",
                    "label": "Full-time"
                },
                {
                    "value": "PART_TIME",
                    "label": "Part-time"
                }
            ]
        )


    # Test 13 - Permanent deletion prevention

    def test_department_delete_protection(self):

        self.authenticate("central")

        response = self.client.delete(
            f"{self.base_url}departments/{self.department.id}/"
        )

        self.assertIn(
            response.status_code,
            [
                status.HTTP_403_FORBIDDEN,
                status.HTTP_405_METHOD_NOT_ALLOWED
            ]
        )

        self.assertTrue(
            Department.objects.filter(
                pk=self.department.pk
            ).exists()
        )


    # Test 14 - Search functionality

    def test_department_search(self):

        self.authenticate("central")

        Department.objects.create(
            code="PSY",
            name="Psychology"
        )

        response = self.client.get(
            f"{self.base_url}departments/?search=Commerce"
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
            response.data["results"][0]["code"],
            "COM"
        )


    # Test 15 - Pagination

    def test_department_pagination(self):

        self.authenticate("central")

        Department.objects.create(
            code="PSY",
            name="Psychology"
        )

        response = self.client.get(
            f"{self.base_url}departments/?page_size=1"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["count"],
            2
        )

        self.assertEqual(
            len(response.data["results"]),
            1
        )

        self.assertIsNotNone(
            response.data["next"]
        )