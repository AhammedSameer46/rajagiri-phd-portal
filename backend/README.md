# Rajagiri PhD Portal — Backend

The Rajagiri PhD Portal backend provides authentication,
authorization, user management, database integration and
academic administration services for the PhD research
management system.

The backend follows a modular architecture to support
future academic and research management functionality.

## 1. Technology Stack

| Technology | Purpose |
|---|---|
| Python 3.14.4 | Backend programming language |
| Django 5.2 | Backend framework |
| Django REST Framework | REST API development |
| Microsoft SQL Server 2025 | Relational database |
| SQL Server Management Studio | Database administration |
| mssql-django | Django SQL Server backend |
| Microsoft ODBC Driver 18 | Database connectivity |
| Simple JWT | JWT authentication |
| django-cors-headers | Cross-origin resource sharing |
| python-dotenv | Environment variable management |

## 2. Backend Setup

### Prerequisites

- Python
- Git
- Microsoft SQL Server
- Microsoft ODBC Driver 18 for SQL Server

Create a database named `RajagiriPhDPortal`
using SQL Server Management Studio.

From the project root, run the following commands.

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

## 3. Environment Variables

Create a `.env` file inside the backend directory.

```env
DJANGO_SECRET_KEY=your_generated_secret_key
```

Generate a secure secret key using the following command.

```powershell
python -c "import secrets; print(secrets.token_urlsafe(50))"
```

Never commit the actual `.env` file, passwords,
authentication tokens or secret keys to version control.

## 4. Database Configuration

The current local development environment uses the
following configuration.

| Configuration | Value |
|---|---|
| Database | RajagiriPhDPortal |
| Server | localhost |
| Authentication | Windows Authentication |
| Database engine | mssql |
| Driver | ODBC Driver 18 for SQL Server |

The local configuration trusts the server certificate.

Production environments must use properly validated
certificates and secure database configuration.

## 5. Database Initialization

Apply database migrations.

```powershell
python manage.py migrate
```

Preview portal role configuration.

```powershell
python manage.py setup_roles
```

Apply portal role configuration.

```powershell
python manage.py setup_roles --apply
```

Create a Django superuser.

```powershell
python manage.py createsuperuser
```

Refer to the SQL Server migration troubleshooting section
if the token blacklist migration fails.

## 6. Run the Backend

```powershell
python manage.py check
python manage.py runserver
```

| Service | URL |
|---|---|
| Backend | http://127.0.0.1:8000/ |
| Django Administration | http://127.0.0.1:8000/admin/ |
| Authentication API | http://127.0.0.1:8000/api/auth/ |

The root URL currently has no application view and
returns HTTP 404.

## 7. Backend Architecture

The backend currently contains the following components.

| Component | Responsibility |
|---|---|
| config/ | Global Django configuration |
| apps/accounts/ | Authentication and authorization |
| models.py | Custom user model |
| serializers.py | API data serialization |
| permissions.py | Role-based permission enforcement |
| roles.py | Centralized portal role definitions |
| views.py | API request handling |
| urls.py | API endpoint routing |
| admin.py | Django administration registration |
| management/commands/ | Custom management commands |
| migrations/ | Database migration history |
| requirements.txt | Python dependencies |

## 8. User Roles and Responsibilities

The portal uses Django Groups for role-based access
control (RBAC).

Four active portal roles are supported.

| Role | Primary responsibility |
|---|---|
| Central Administrator | Academic administration |
| IT Administrator | Account and access management |
| Research Guide | Research supervision |
| Scholar | Personal academic and research activities |

The responsibilities below describe the planned
functional scope. Individual academic modules will
be implemented in subsequent development phases.

### 8.1 Central Administrator

- Review PhD applications.
- Approve or reject applications.
- Manage academic scholar records.
- Manage research guide records.
- Allocate and reassign research guides.
- Monitor scholar onboarding.
- Manage academic approvals.
- Access authorized administrative reports.

### 8.2 IT Administrator

- Create scholar portal accounts.
- Create research guide portal accounts.
- Manage institutional email assignments.
- Manage account activation.
- Import verified existing scholar records.
- Suspend and reactivate authorized accounts.
- Manage technical account access.

The IT Administrator does not make academic
admission decisions.

Institutional email accounts are created externally
by the institution's IT department.

### 8.3 Research Guide

- View assigned scholars.
- Monitor research progress.
- Review research submissions.
- Provide authorized feedback.
- Manage research meetings.
- Review progress reports.

Access to scholar information must be restricted
to authorized scholar-guide relationships.

### 8.4 Scholar

- View personal academic information.
- View assigned research guides.
- Manage permitted profile information.
- Submit research-related documents.
- Track academic and research progress.
- Access notifications.

## 9. Role Management

Portal role definitions are centralized inside
`apps/accounts/roles.py`.

```python
CENTRAL_ADMIN = "Central Administrator"
IT_ADMIN = "IT Administrator"
RESEARCH_GUIDE = "Research Guide"
SCHOLAR = "Scholar"
```

The `PORTAL_ROLES` collection defines the active
portal roles.

The `get_portal_roles()` function retrieves recognized
roles assigned to an authenticated, active user.

### Role Setup Command

Preview configuration changes without modifying
the database.

```powershell
python manage.py setup_roles
```

Apply configuration changes.

```powershell
python manage.py setup_roles --apply
```

The management command supports the following operations.

- Create missing active portal groups.
- Preserve existing active groups.
- Rename Centre Administrator to Central Administrator.
- Preserve existing group memberships during renaming.
- Identify retired groups.
- Report assigned user counts for retired groups.
- Prevent conflicting administrator group renames.

### Retired Roles

The following roles have been removed from the active
portal authorization structure.

- Applicant
- Department Coordinator
- Authorised Approver

Existing database groups are preserved to avoid
unnecessary data loss.

Retired groups are excluded from portal role retrieval
and role-based API permission checks.

Retirement is enforced through application logic.
The groups may still exist in Django Administration
and retain separately assigned Django permissions.

Applicant registration will be managed through a
dedicated application workflow.

## 10. Authentication

The backend uses JSON Web Token (JWT) authentication
through Django REST Framework Simple JWT.

### Authentication API Endpoints

Base URL

`http://127.0.0.1:8000/api/auth/`

| Method | Endpoint | Description |
|---|---|---|
| POST | login/ | Obtain access and refresh tokens |
| POST | refresh/ | Generate a new access token |
| GET | me/ | Retrieve authenticated user and active roles |
| POST | logout/ | Revoke a refresh token |

### Authorization Header

Protected endpoints require a valid access token.

```http
Authorization: Bearer ACCESS_TOKEN
```

### Token Lifetimes

| Token | Current lifetime |
|---|---|
| Access token | 5 minutes |
| Refresh token | 1 day |

### Logout and Token Revocation

Logout blacklists the supplied refresh token.

A blacklisted refresh token cannot be used to obtain
new access tokens.

Previously issued access tokens remain valid until
their expiration.

### Current Authentication Method

The current implementation supports username and
password authentication.

Institutional email login, account activation and
password recovery are planned for subsequent phases.

Google Workspace authentication is deferred.

## 11. Role-Based Access Control

The backend implements role-based authorization using
the custom `HasPortalRole` permission class.

Permission enforcement includes the following checks.

- User authentication.
- Active account status.
- Recognized portal role membership.
- Required role configuration.
- Access restrictions for unauthorized roles.
- Exclusion of retired portal roles.

Django superuser status does not automatically bypass
the custom portal role permission checks.

### Example Permission Configuration

```python
permission_classes = [
    IsAuthenticated,
    HasPortalRole,
]

required_roles = (SCHOLAR,)
```

An endpoint can also permit multiple authorized roles.

```python
required_roles = (
    CENTRAL_ADMIN,
    IT_ADMIN,
)
```

Permission enforcement is performed by the backend
independently of frontend navigation and dashboard
visibility.

## 12. Development Permission Test Endpoints

The following endpoints are temporary and intended
for local development and permission verification.

| Method | Endpoint | Required role |
|---|---|---|
| GET | /api/auth/test/scholar/ | Scholar |
| GET | /api/auth/test/guide/ | Research Guide |
| GET | /api/auth/test/central-admin/ | Central Administrator |
| GET | /api/auth/test/it-admin/ | IT Administrator |

These endpoints must be removed or disabled before
production deployment.

## 13. Permission Testing

Role-based access control was tested locally using
PowerShell and four dedicated test accounts.

Each test account was active and had exactly one
portal role.

Staff and superuser privileges were disabled for
all four test accounts.

### Permission Test Matrix

| User role | Scholar API | Guide API | Central Admin API | IT Admin API |
|---|---|---|---|---|
| Scholar | 200 | 403 | 403 | 403 |
| Research Guide | 403 | 200 | 403 | 403 |
| Central Administrator | 403 | 403 | 200 | 403 |
| IT Administrator | 403 | 403 | 403 | 200 |

### Unauthenticated Access Testing

| Endpoint | Expected | Actual | Result |
|---|---|---|---|
| /api/auth/me/ | 401 | 401 | PASS |
| /api/auth/test/scholar/ | 401 | 401 | PASS |
| /api/auth/test/guide/ | 401 | 401 | PASS |
| /api/auth/test/central-admin/ | 401 | 401 | PASS |
| /api/auth/test/it-admin/ | 401 | 401 | PASS |

### Test Results

| Test category | Passed | Failed |
|---|---|---|
| Authorized role access | 4 | 0 |
| Unauthorized cross-role access | 12 | 0 |
| Unauthenticated access | 5 | 0 |
| Total | 21 | 0 |

All 21 tested permission scenarios passed.

Additional automated regression tests and
object-level authorization tests remain planned.

### HTTP Response Codes

| Status code | Meaning |
|---|---|
| 200 | Successful request |
| 400 | Invalid request |
| 401 | Missing or invalid authentication |
| 403 | Insufficient permissions |
| 404 | Resource or endpoint unavailable |
| 405 | HTTP method not allowed |

## 14. SQL Server Migration Troubleshooting

A compatibility issue may occur during the following
Simple JWT migration.

`token_blacklist.0008_migrate_to_bigautofield`

SQL Server may reject changes to the `token_id` column
because of a dependent UNIQUE constraint.

### Local Development Workaround

1. Stop the Django server.
2. Back up the database.
3. Inspect constraints on
   `dbo.token_blacklist_blacklistedtoken`.
4. Identify and temporarily remove the dependent
   UNIQUE constraint on `token_id`.
5. Run `python manage.py migrate` again.
6. Restore uniqueness on `token_id` if missing.
7. Verify the primary key, foreign key and unique
   constraint before restarting the server.

Constraint names may differ between installations.

Reference:

https://github.com/jazzband/djangorestframework-simplejwt/issues/615

The migration was completed successfully in the
local development database after resolving the
constraint conflict.

Automated migration compatibility for fresh
deployments remains to be addressed.




## 15. Planned Account Onboarding Workflow

### New Scholars

1. Applicant submits an application.
2. Central Administrator reviews the application.
3. Approved applications generate academic profiles.
4. A unique Scholar ID is assigned.
5. Approved scholars enter the IT administration queue.
6. IT Administrator assigns the institutional email.
7. IT Administrator creates the portal account.
8. Scholar receives an account activation link.
9. Scholar creates a portal password.
10. Central Administrator manages guide allocation
    after account creation.

### Research Guides

1. Research guide information is collected.
2. Academic authorization is verified.
3. IT Administrator assigns the institutional email.
4. IT Administrator creates the portal account.
5. Research Guide receives an activation link.
6. Research Guide activates the account.

Manual account creation by authorized IT
administrators will also be supported.

### Existing Scholars

Existing verified scholar records will be supported
through a dedicated CSV or Excel bulk import workflow.

The import module will include:

- Standard import templates.
- Required field validation.
- Duplicate detection.
- Import previews.
- Validation error reporting.
- Academic record verification.
- Account provisioning.
- Individual activation notifications.

Academic profiles and authentication accounts will
be maintained separately.

## 16. Backend Development Status

### Core Infrastructure

- [x] Django backend initialization
- [x] Microsoft SQL Server integration
- [x] Custom user model
- [x] Initial database migrations
- [x] Django administration
- [x] Environment variable configuration

### Authentication

- [x] JWT login
- [x] Current user API
- [x] User role retrieval
- [x] JWT token refresh
- [x] Logout API
- [x] Refresh token blacklisting
- [x] Manual authentication API testing
- [ ] Institutional email login
- [ ] Email verification
- [ ] Account activation
- [ ] Password reset
- [ ] Authentication rate limiting

### Authorization

- [x] Four active portal roles
- [x] Centralized role definitions
- [x] Role setup management command
- [x] Role configuration preview mode
- [x] Role-based API permission enforcement
- [x] Retired role filtering
- [x] Cross-role permission testing
- [x] Unauthenticated access testing
- [ ] Object-level access control
- [x] Academic API automated regression test suite
- [ ] Comprehensive authentication regression suite
### Academic Administration

- [ ] Department management
- [ ] Research discipline management
- [ ] Academic year management
- [ ] Admission batch management
- [ ] PhD regulation management
- [ ] Study mode configuration
- [ ] Applicant registration
- [ ] Application approval and rejection
- [ ] Scholar profile management
- [ ] Research guide profile management
- [ ] Scholar and guide account provisioning
- [ ] Bulk scholar import
- [ ] Research guide allocation
- [ ] Guide allocation history
- [x] Department management
- [x] Research discipline management
- [x] Academic year management
- [x] Admission batch management
- [x] PhD regulation management
- [x] Study mode configuration

### Research Management

- [ ] Research document management
- [ ] Research milestone tracking
- [ ] Research progress reports
- [ ] Research meetings
- [ ] Academic review workflows
- [ ] Notifications
- [ ] Reporting and analytics
- [ ] Audit logging

### Integration and Deployment

- [ ] Frontend API integration
- [ ] Production security configuration
- [ ] Database backup and recovery planning
- [ ] Deployment configuration
- [ ] Production deployment



## 18. Academic Master Data Management

The Academic Master Data module provides centralized
management of academic information required throughout
the PhD Scholar Management Portal.

The module is implemented inside `apps/academics/`.

### 18.1 Supported Components

| Component | Description |
|---|---|
| Department | Institutional academic departments |
| Research Discipline | Research specialization areas |
| Academic Year | Academic calendar management |
| Admission Batch | Admission cycles within academic years |
| Regulation | PhD regulation versions and effective dates |
| Study Mode | Full-time and part-time study options |

### 18.2 Database Architecture

| Database Table | Purpose |
|---|---|
| academics_department | Department records |
| academics_researchdiscipline | Research discipline records |
| academics_researchdiscipline_departments | Department-discipline relationships |
| academics_academicyear | Academic year records |
| academics_admissionbatch | Admission batch records |
| academics_regulation | Regulation records |

Study modes are implemented using Django TextChoices
and do not require a separate database table.

### 18.3 Database Relationships

- A department can offer multiple research disciplines.
- A research discipline can belong to multiple departments.
- An academic year can contain multiple admission batches.
- Each admission batch belongs to one academic year.
- Academic years referenced by admission batches are
  protected against deletion through Django.

The future Scholar model will associate each scholar
with one department.

### 18.4 Academic API Endpoints

Base URL

`http://127.0.0.1:8000/api/academics/`

| Endpoint | Supported Methods |
|---|---|
| departments/ | GET, POST |
| departments/{id}/ | GET, PUT, PATCH |
| disciplines/ | GET, POST |
| disciplines/{id}/ | GET, PUT, PATCH |
| academic-years/ | GET, POST |
| academic-years/{id}/ | GET, PUT, PATCH |
| admission-batches/ | GET, POST |
| admission-batches/{id}/ | GET, PUT, PATCH |
| regulations/ | GET, POST |
| regulations/{id}/ | GET, PUT, PATCH |
| study-modes/ | GET |

All academic endpoints require JWT authentication
and a recognized portal role.

### 18.5 Academic Access Control

| Operation | Central Admin | IT Admin | Guide | Scholar |
|---|---|---|---|---|
| View active records | Yes | Yes | Yes | Yes |
| View inactive records | Yes | No | No | No |
| Create records | Yes | No | No | No |
| Update records | Yes | No | No | No |
| Deactivate records | Yes | No | No | No |
| Reactivate records | Yes | No | No | No |
| Permanently delete records | No | No | No | No |

Study modes are read-only for all portal roles.

Academic models are registered as read-only in
Django Administration.

### 18.6 Validation and Data Integrity

The academic module implements the following rules.

- Unique department names and codes.
- Unique research discipline names and codes.
- Unique academic year names.
- Unique regulation codes.
- Unique admission batch names within an academic year.
- Academic year end dates must follow start dates.
- Regulation end dates cannot precede effective dates.
- Regulation end dates may be empty.
- Duplicate department assignments are rejected.
- Research disciplines require at least one department
  through the API.
- New assignments to inactive departments are rejected.
- New admission batches cannot reference inactive years.
- Permanent deletion is disabled through academic APIs.

### 18.7 Activation and Deactivation

Academic records support soft deactivation using
the `is_active` field.

Example deactivation request:

```json
{
    "is_active": false
}
```

Example reactivation request:

```json
{
    "is_active": true
}
```

Deactivating a department preserves existing research
discipline relationships.

Inactive departments are excluded from discipline
relationship responses for non-Central Administrator users.

Deactivating an academic year hides associated admission
batches from non-Central Administrator users while
preserving each batch's individual activation status.

### 18.8 Search and Filtering

The API supports search, ordering and pagination.

Example requests:

```http
GET /api/academics/departments/?search=Commerce

GET /api/academics/departments/?ordering=name

GET /api/academics/departments/?ordering=-name

GET /api/academics/disciplines/?department=1

GET /api/academics/admission-batches/?academic_year=1

GET /api/academics/regulations/?is_active=true
```

The Central Administrator can filter active and
inactive records.

Other portal roles receive active records regardless
of the supplied `is_active` parameter.

### 18.9 Pagination

| Configuration | Value |
|---|---|
| Default page size | 20 |
| Maximum page size | 100 |
| Page parameter | page |
| Page size parameter | page_size |

Example request:

```http
GET /api/academics/departments/?page=1&page_size=10
```

Paginated responses follow this structure:

```json
{
    "count": 0,
    "next": null,
    "previous": null,
    "results": []
}
```

The study mode endpoint returns an unpaginated list.

### 18.10 Study Modes

Supported study modes:

```json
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
```

### 18.11 Automated Testing

The academic module includes a permanent Django REST
Framework regression test suite.

Test file:

`apps/academics/tests.py`

Isolated test configuration:

`config/test_settings.py`

Run academic tests:

```powershell
python manage.py test apps.academics --settings=config.test_settings --verbosity=2
```

Run all backend tests:

```powershell
python manage.py test --settings=config.test_settings
```

Automated testing uses an isolated, in-memory SQLite
database. Microsoft SQL Server remains the primary
development database.

Automated test coverage includes:

- JWT-protected endpoint access.
- Unauthorized access prevention.
- Central Administrator permissions.
- Department creation and validation.
- Duplicate record prevention.
- Academic year date validation.
- Admission batch uniqueness.
- Cross-year batch name reuse.
- Inactive record visibility.
- Research discipline relationships.
- Regulation date validation.
- Study mode retrieval.
- Permanent deletion prevention.
- Search and pagination.

### 18.12 Test Results

| Metric | Result |
|---|---|
| Permanent automated tests | 15 |
| Passed | 15 |
| Failed | 0 |

Additional manual API integration tests were performed
against Microsoft SQL Server using PowerShell and SSMS.

### 18.13 Future Academic Integration

The academic master data module will support future
development of the following features.

- Applicant registration.
- Application review and approval.
- Scholar profile management.
- Research guide profile management.
- Bulk scholar onboarding.
- Research guide allocation.
- Academic regulation assignment.
- Research progress management.
- Institutional reporting.

Institution-specific academic rules remain subject
to confirmation.

## 19. API Documentation

Frontend developers and integration engineers can
refer to the following documentation.

| Module | Documentation |
|---|---|
| Academic Master Data | [Academic API Documentation](docs/ACADEMICS_API.md) |

The documentation includes authentication requirements,
endpoint specifications, request and response examples,
role-based permissions, validation rules, pagination,
filtering and frontend integration examples.

## 17. Development Notice

The backend is currently intended for local
development and testing.

Academic workflows and approval requirements remain
subject to institutional confirmation.

Production deployment requires additional security
hardening, comprehensive testing and deployment
configuration.