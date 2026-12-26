
# Rajagiri PhD Portal - Backend

The Rajagiri PhD Portal backend provides secure authentication,
role-based authorization, academic administration, admission
configuration and database integration for the PhD Scholar
Management Portal.

The backend follows a modular architecture designed to support
the complete PhD scholar lifecycle, from admission and onboarding
to research supervision and academic progress management.

## 1. Technology Stack

| Technology | Purpose |
|---|---|
| Python 3.14.4 | Backend programming language |
| Django 5.2 | Backend framework |
| Django REST Framework | REST API development |
| Microsoft SQL Server 2025 | Primary relational database |
| SQL Server Management Studio | Database administration |
| mssql-django | Django SQL Server backend |
| Microsoft ODBC Driver 18 | Database connectivity |
| Simple JWT | JWT authentication |
| django-cors-headers | Cross-origin resource sharing |
| python-dotenv | Environment variable management |
| SQLite | Isolated automated test database |
| Django InMemoryStorage | Isolated automated test file storage |
| PowerShell | Local API integration testing |

## 2. Backend Setup

### Prerequisites

- Python
- Git
- Microsoft SQL Server
- SQL Server Management Studio
- Microsoft ODBC Driver 18 for SQL Server

Create a database named `RajagiriPhDPortal` using SQL Server
Management Studio.

From the project root, run:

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

Generate a secure secret key:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(50))"
```

Never commit the actual `.env` file, passwords, authentication
tokens or secret keys to version control.

## 4. Database Configuration

The current local development environment uses the following
configuration.

| Configuration | Value |
|---|---|
| Database | RajagiriPhDPortal |
| Server | localhost |
| Authentication | Windows Authentication |
| Database engine | mssql |
| Driver | ODBC Driver 18 for SQL Server |
| Application timezone | Asia/Kolkata |
| Timezone support | Enabled |

The local configuration trusts the SQL Server certificate.

Production environments must use properly validated certificates
and secure database configuration.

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

Verify the migration status.

```powershell
python manage.py showmigrations
```

Refer to the SQL Server migration troubleshooting section if a
token blacklist migration fails.

## 6. Running the Backend

Run Django system checks.

```powershell
python manage.py check
```

Start the development server.

```powershell
python manage.py runserver
```

### Local Development URLs

| Service | URL |
|---|---|
| Backend | http://127.0.0.1:8000/ |
| Django Administration | http://127.0.0.1:8000/admin/ |
| Authentication API | http://127.0.0.1:8000/api/auth/ |
| Academic API | http://127.0.0.1:8000/api/academics/ |
| Admission Management API | http://127.0.0.1:8000/api/admissions/manage/ |
| Public Admission API | http://127.0.0.1:8000/api/admissions/windows/ |

The root URL currently has no application view and returns
HTTP 404.

The Django development server is intended for local development
and testing.

## 7. Backend Architecture

```text
backend/
|
|-- apps/
|   |
|   |-- accounts/
|   |   |-- management/
|   |   |   `-- commands/
|   |   |       `-- setup_roles.py
|   |   |-- migrations/
|   |   |-- admin.py
|   |   |-- models.py
|   |   |-- permissions.py
|   |   |-- roles.py
|   |   |-- serializers.py
|   |   |-- urls.py
|   |   `-- views.py
|   |
|   |-- academics/
|   |   |-- migrations/
|   |   |-- admin.py
|   |   |-- models.py
|   |   |-- serializers.py
|   |   |-- tests.py
|   |   |-- urls.py
|   |   `-- views.py
|   |
|   `-- applications/
|       |-- migrations/
|       |-- admin.py
|       |-- apps.py
|       |-- mixins.py
|       |-- models.py
|       |-- permissions.py
|       |-- public_serializers.py
|       |-- public_views.py
|       |-- serializers.py
|       |-- tests.py
|       |-- urls.py
|       `-- views.py
|
|-- config/
|   |-- settings.py
|   |-- test_settings.py
|   |-- urls.py
|   |-- asgi.py
|   `-- wsgi.py
|
|-- docs/
|   |-- ACADEMICS_API.md
|   `-- ADMISSIONS_API.md
|
|-- scripts/
|   `-- api-session.ps1
|
|-- media/
|-- .env
|-- .gitignore
|-- manage.py
|-- requirements.txt
`-- README.md
```

The tree shows the main implemented components. Supporting files
are omitted for readability.

### Module Responsibilities

| Module | Responsibility |
|---|---|
| accounts | Authentication, user model and role-based authorization |
| academics | Academic master data management |
| applications | Admission windows, offerings, document requirements and notices |
| config | Global Django configuration |
| docs | API documentation for frontend integration |
| scripts | Reusable local API testing utilities |
| media | Locally stored uploaded files |

The applications module currently implements admission
configuration and public admission discovery.

Applicant registration and application submission are planned
extensions of this module.

## 8. User Roles and Responsibilities

The portal uses Django Groups for role-based access control.

Four active portal roles are supported.

| Role | Primary Responsibility |
|---|---|
| Central Administrator | Academic and admission administration |
| IT Administrator | Account provisioning and technical access management |
| Research Guide | Research supervision |
| Scholar | Personal academic and research activities |

The responsibilities below include implemented functionality
and planned institutional workflows.

### 8.1 Central Administrator

- Manage academic master data.
- Configure admission windows.
- Configure admission offerings.
- Configure applicant document requirements.
- Upload and download admission notices.
- Publish and withdraw admissions.
- Review PhD applications in the future application workflow.
- Approve or reject applications.
- Manage academic scholar records.
- Manage research guide records.
- Allocate and reassign research guides.
- Monitor scholar onboarding.
- Manage academic approvals.
- Access authorized administrative reports.

### 8.2 IT Administrator

- Create authorized scholar accounts.
- Create authorized research guide accounts.
- Manage institutional email assignments.
- Manage account activation.
- Import verified existing scholar records.
- Suspend and reactivate authorized accounts.
- Manage technical account access.

The IT Administrator does not make academic admission decisions.

Institutional email accounts are created externally by the
institution's IT department.

Account provisioning and activation workflows remain under
development.

### 8.3 Research Guide

- View assigned scholars.
- Monitor research progress.
- Review research submissions.
- Provide authorized feedback.
- Manage research meetings.
- Review progress reports.

Future access to scholar information must be restricted to
authorized scholar-guide relationships.

### 8.4 Scholar

- View personal academic information.
- View assigned research guides.
- Manage permitted profile information.
- Submit research-related documents.
- Track academic and research progress.
- Access notifications.

## 9. Portal Role Management

Role definitions are centralized in:

```text
apps/accounts/roles.py
```

```python
CENTRAL_ADMIN = "Central Administrator"
IT_ADMIN = "IT Administrator"
RESEARCH_GUIDE = "Research Guide"
SCHOLAR = "Scholar"
```

The `PORTAL_ROLES` collection defines the active portal roles.

The `get_portal_roles()` function retrieves recognized roles
assigned to an authenticated, active user.

### Role Setup Command

Preview configuration changes without modifying the database.

```powershell
python manage.py setup_roles
```

Apply configuration changes.

```powershell
python manage.py setup_roles --apply
```

The command supports:

- Creating missing active portal groups.
- Preserving existing active groups.
- Renaming Centre Administrator to Central Administrator.
- Preserving memberships during group renaming.
- Identifying retired groups.
- Reporting assigned user counts for retired groups.
- Preventing conflicting administrator group renames.

### Retired Roles

The following roles have been removed from the active portal
authorization structure.

- Applicant
- Department Coordinator
- Authorised Approver

Existing retired database groups are preserved to prevent
unnecessary data loss.

Retired groups are excluded from recognized portal role retrieval
and custom role-based permission checks.

Retirement is enforced through application logic. Existing groups
may still retain separately assigned Django permissions.

Applicant registration will be handled through a dedicated
application workflow without requiring an Applicant portal group.

## 10. Authentication

The backend uses JSON Web Token authentication through Django REST
Framework Simple JWT.

### Authentication API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/login/ | Obtain access and refresh tokens |
| POST | /api/auth/refresh/ | Generate a new access token |
| GET | /api/auth/me/ | Retrieve authenticated user and active roles |
| POST | /api/auth/logout/ | Revoke a refresh token |

### Authorization Header

Protected endpoints require a valid access token.

```http
Authorization: Bearer ACCESS_TOKEN
```

### Token Lifetimes

| Token | Current Lifetime |
|---|---|
| Access token | 5 minutes |
| Refresh token | 1 day |

### Logout and Token Revocation

Logout blacklists the supplied refresh token.

A blacklisted refresh token cannot be used to obtain new access
tokens.

Previously issued access tokens remain valid until expiration
under the current implementation.

### Current Authentication Method

The current implementation supports username and password
authentication.

Institutional email login, account activation, email verification
and password recovery are planned for subsequent phases.

Google Workspace authentication is deferred.

## 11. Role-Based Access Control

The backend implements role-based authorization using the custom
`HasPortalRole` permission class.

Permission enforcement includes:

- User authentication.
- Active account status.
- Recognized portal role membership.
- Required role configuration.
- Access restrictions for unauthorized roles.
- Exclusion of retired portal roles.

Django superuser status does not automatically bypass custom
portal role permission checks.

### Example Permission Configuration

```python
permission_classes = [
    IsAuthenticated,
    HasPortalRole,
]

required_roles = (SCHOLAR,)
```

Multiple authorized roles can also be supported.

```python
required_roles = (
    CENTRAL_ADMIN,
    IT_ADMIN,
)
```

Permission enforcement is performed by the backend independently
of frontend navigation and dashboard visibility.

## 12. Development Permission Test Endpoints

The following endpoints are temporary and intended for local
development and permission verification.

| Method | Endpoint | Required Role |
|---|---|---|
| GET | /api/auth/test/scholar/ | Scholar |
| GET | /api/auth/test/guide/ | Research Guide |
| GET | /api/auth/test/central-admin/ | Central Administrator |
| GET | /api/auth/test/it-admin/ | IT Administrator |

These development endpoints must be removed or disabled before
production deployment.

### Verified Role Permission Matrix

| User Role | Scholar API | Guide API | Central Admin API | IT Admin API |
|---|---|---|---|---|
| Scholar | 200 | 403 | 403 | 403 |
| Research Guide | 403 | 200 | 403 | 403 |
| Central Administrator | 403 | 403 | 200 | 403 |
| IT Administrator | 403 | 403 | 403 | 200 |

### Manual Permission Test Results

| Test Category | Passed | Failed |
|---|---:|---:|
| Authorized role access | 4 | 0 |
| Unauthorized cross-role access | 12 | 0 |
| Unauthenticated access | 5 | 0 |
| Total | 21 | 0 |

The initial authentication permission scenarios passed.

A comprehensive standalone authentication regression suite and
object-level scholar-guide authorization tests remain planned.

## 13. Academic Master Data Management

The Academic Master Data module is implemented inside:

```text
apps/academics/
```

It provides centralized academic information required throughout
the PhD Scholar Management Portal.

### 13.1 Supported Components

| Component | Description |
|---|---|
| Department | Institutional academic departments |
| Research Discipline | Research specialization areas |
| Academic Year | Academic calendar management |
| Admission Batch | Admission cycles within academic years |
| Regulation | PhD regulation versions and effective dates |
| Study Mode | Full-time and part-time study options |

### 13.2 Database Architecture

| Database Table | Purpose |
|---|---|
| academics_department | Department records |
| academics_researchdiscipline | Research discipline records |
| academics_researchdiscipline_departments | Department-discipline relationships |
| academics_academicyear | Academic year records |
| academics_admissionbatch | Admission batch records |
| academics_regulation | Regulation records |

Study modes are implemented using Django TextChoices and do not
require a separate database table.

### 13.3 Database Relationships

- A department can offer multiple research disciplines.
- A research discipline can belong to multiple departments.
- An academic year can contain multiple admission batches.
- Each admission batch belongs to one academic year.
- Referenced academic years are protected against deletion
  through Django.

The future Scholar model is planned to associate each scholar
with a department.

### 13.4 Academic API Endpoints

Base path:

```text
/api/academics/
```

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

Academic endpoints require JWT authentication and a recognized
portal role.

### 13.5 Academic Access Control

| Operation | Central Admin | IT Admin | Guide | Scholar |
|---|---|---|---|---|
| View active records | Yes | Yes | Yes | Yes |
| View inactive records | Yes | No | No | No |
| Create records | Yes | No | No | No |
| Update records | Yes | No | No | No |
| Deactivate records | Yes | No | No | No |
| Reactivate records | Yes | No | No | No |
| Permanently delete | No | No | No | No |

Study modes are read-only for all portal roles.

Academic models are registered as read-only in Django
Administration.

### 13.6 Validation and Data Integrity

The academic module implements:

- Unique department names and codes.
- Unique research discipline names and codes.
- Unique academic year names.
- Unique regulation codes.
- Unique admission batch names within an academic year.
- Academic year end dates must follow start dates.
- Regulation end dates cannot precede effective dates.
- Regulation end dates may be empty.
- Duplicate department assignments are rejected.
- Research disciplines require at least one department through
  the API.
- New assignments to inactive departments are rejected.
- New admission batches cannot reference inactive years.
- Permanent deletion is disabled through academic APIs.

### 13.7 Activation and Deactivation

Academic records support soft deactivation through the
`is_active` field.

Deactivate:

```json
{
    "is_active": false
}
```

Reactivate:

```json
{
    "is_active": true
}
```

Deactivating a department preserves existing research discipline
relationships.

Inactive departments are excluded from discipline relationship
responses for non-Central Administrator users.

Deactivating an academic year hides associated admission batches
from non-Central Administrator users while preserving individual
batch activation states.

### 13.8 Search and Filtering

Example requests:

```http
GET /api/academics/departments/?search=Commerce

GET /api/academics/departments/?ordering=name

GET /api/academics/departments/?ordering=-name

GET /api/academics/disciplines/?department=1

GET /api/academics/admission-batches/?academic_year=1

GET /api/academics/regulations/?is_active=true
```

Central Administrators can filter active and inactive records.

Other portal roles receive active records regardless of the
supplied `is_active` parameter.

### 13.9 Pagination

| Configuration | Value |
|---|---|
| Default page size | 20 |
| Maximum page size | 100 |
| Page parameter | page |
| Page size parameter | page_size |

Example:

```http
GET /api/academics/departments/?page=1&page_size=10
```

Empty paginated response:

```json
{
    "count": 0,
    "next": null,
    "previous": null,
    "results": []
}
```

The study mode endpoint returns an unpaginated list.

### 13.10 Study Modes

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

### 13.11 Academic Testing

The academic module contains 15 permanent automated tests.

Additional manual API integration tests were performed against
Microsoft SQL Server using PowerShell and SSMS.

Detailed documentation:

[Academic API Documentation](docs/ACADEMICS_API.md)

## 14. Admission Management

The Admission Management module is implemented inside:

```text
apps/applications/
```

It provides centralized configuration of PhD admission windows,
eligible research offerings, applicant document requirements
and downloadable admission notices.

### 14.1 Implemented Components

| Component | Responsibility |
|---|---|
| AdmissionWindow | Admission period and publication configuration |
| AdmissionOffering | Department, discipline and study mode combinations |
| DocumentRequirement | Required documents, applicability and file restrictions |
| Admission notice | Controlled PDF upload and download |
| Public admission APIs | Published admission information for prospective applicants |

### 14.2 Database Architecture

| Database Table | Purpose |
|---|---|
| applications_admissionwindow | Admission window configuration |
| applications_admissionoffering | Admission offering records |
| applications_documentrequirement | Applicant document requirement configuration |

### 14.3 Database Relationships

```mermaid
erDiagram
    ACADEMIC_YEAR ||--o{ ADMISSION_BATCH : contains
    ADMISSION_BATCH ||--o{ ADMISSION_WINDOW : schedules
    ADMISSION_WINDOW ||--o{ ADMISSION_OFFERING : provides
    ADMISSION_WINDOW ||--o{ DOCUMENT_REQUIREMENT : defines
    DEPARTMENT ||--o{ ADMISSION_OFFERING : offers
    RESEARCH_DISCIPLINE ||--o{ ADMISSION_OFFERING : specifies
    DEPARTMENT }o--o{ RESEARCH_DISCIPLINE : supports
```

Each admission window belongs to one admission batch.

Each offering belongs to one admission window and references
one department, one research discipline and one study mode.

Each document requirement belongs to one admission window.

Admission windows also maintain creator and updater audit
references.

### 14.4 Admission Lifecycle

Admission window status is calculated dynamically from activation
state and configured opening and closing timestamps.

| Status | Description |
|---|---|
| DISABLED | Window, admission batch or academic year is inactive |
| UPCOMING | Enabled and before opening time |
| OPEN | Within the admission period |
| CLOSED | At or after closing time |

The opening boundary is inclusive and the closing boundary
is exclusive.

```text
opens_at <= current_time < closes_at
```

```mermaid
stateDiagram-v2
    [*] --> DISABLED
    DISABLED --> UPCOMING: Enable before opening
    DISABLED --> OPEN: Enable during admission period
    DISABLED --> CLOSED: Enable after deadline
    UPCOMING --> OPEN: Opening time reached
    OPEN --> CLOSED: Closing time reached
    UPCOMING --> DISABLED: Withdraw
    OPEN --> DISABLED: Withdraw
    CLOSED --> DISABLED: Withdraw
    CLOSED --> OPEN: Valid deadline extension
```

The diagram illustrates common lifecycle transitions.
Status is recalculated when dates or related activation states change.

### 14.5 Admission Window Validation

- Admission title is required.
- Titles must be unique within the admission batch.
- Admission batch must exist and be active.
- The related academic year must be active.
- Closing time must be later than opening time.
- New windows must initially be disabled.
- An eligible offering is required before enabling a window.
- Creator and updater fields are maintained by the backend.
- Permanent deletion is prohibited through management APIs.

### 14.6 Admission Offering Validation

An offering associates:

- Admission window
- Department
- Research discipline
- Study mode

Supported study modes:

```text
FULL_TIME
PART_TIME
```

Validation includes:

- Valid admission window.
- Valid department and research discipline.
- Correct department-discipline relationship.
- Active academic records for active offerings.
- Valid study mode.
- Duplicate combination prevention.
- Protection against deactivation of the last eligible offering
  of an enabled admission window.

### 14.7 Document Requirement Configuration

Each document requirement supports:

- Document name and description.
- Required or optional status.
- Applicable study mode.
- Allowed file extensions.
- Maximum file size.
- Display order.
- Activation status.

Supported applicability values:

| Value | Description |
|---|---|
| ALL | All applicants |
| FULL_TIME | Full-time applicants |
| PART_TIME | Part-time applicants |

Supported file extensions include PDF, JPG, JPEG and PNG.

At least one file format must be enabled.

Document maximum sizes are configurable between 1 and 20 MB.

Computed fields include allowed extensions and maximum size in
bytes.

These configuration rules will be used by the future applicant
document upload workflow.

## 15. Admission Management API Endpoints

Management base path:

```text
/api/admissions/manage/
```

Management endpoints require JWT authentication and the
Central Administrator role.

### 15.1 Admission Windows

| Method | Endpoint |
|---|---|
| GET, POST | windows/ |
| GET, PUT, PATCH | windows/{id}/ |
| GET | windows/{id}/notice/ |

### 15.2 Admission Offerings

| Method | Endpoint |
|---|---|
| GET, POST | offerings/ |
| GET, PUT, PATCH | offerings/{id}/ |

### 15.3 Document Requirements

| Method | Endpoint |
|---|---|
| GET, POST | document-requirements/ |
| GET, PUT, PATCH | document-requirements/{id}/ |

### 15.4 Admission Management Permissions

| Role | Read | Create | Update | Permanent Delete |
|---|---|---|---|---|
| Central Administrator | Yes | Yes | Yes | No |
| IT Administrator | No | No | No | No |
| Research Guide | No | No | No | No |
| Scholar | No | No | No | No |
| Unauthenticated Visitor | No | No | No | No |

Admission models are registered as read-only in Django
Administration.

Management operations support appropriate activation and
deactivation controls to preserve records.

### 15.5 Publishing an Admission Window

```http
PATCH /api/admissions/manage/windows/{id}/
```

```json
{
    "is_enabled": true
}
```

The window must contain at least one eligible offering.

### 15.6 Withdrawing an Admission Window

```http
PATCH /api/admissions/manage/windows/{id}/
```

```json
{
    "is_enabled": false
}
```

Withdrawal removes the window from public discovery and protects
its nested public endpoints.

Existing offerings, document requirements, admission notices
and audit information remain preserved.

## 16. Public Admission APIs

Public base path:

```text
/api/admissions/
```

Public endpoints do not require authentication.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | windows/ | List published admission windows |
| GET | windows/{id}/ | Retrieve published admission details |
| GET | windows/{id}/offerings/ | Retrieve eligible offerings |
| GET | windows/{id}/document-requirements/ | Retrieve active document requirements |
| GET | windows/{id}/notice/ | Download admission notice |

Public endpoints support GET, HEAD and OPTIONS.

### 16.1 Publication Rules

Public admission information is available when:

- The admission window is enabled.
- The admission batch is active.
- The academic year is active.
- At least one eligible offering exists.
- The offering references an active department and discipline.
- The department-discipline relationship remains valid.

Published upcoming and closed admissions remain visible.

The `is_open` field indicates whether the admission period is
currently open.

The offering `is_available` field incorporates eligibility and
admission window availability.

### 16.2 Public Data Protection

Public serializers exclude:

- Creator and updater audit information.
- Internal timestamps.
- Raw file storage paths.
- Administrative activation flags.
- Internal file-format configuration flags.

Each public serializer exposes an explicit set of permitted fields.

### 16.3 Search and Filtering

Public admission searches support:

- Admission window title.
- Admission batch name.
- Academic year name.

Example requests:

```http
GET /api/admissions/windows/?search=January

GET /api/admissions/windows/15/offerings/?department=1

GET /api/admissions/windows/15/offerings/?study_mode=FULL_TIME

GET /api/admissions/windows/15/document-requirements/?study_mode=PART_TIME
```

Record IDs are illustrative and must be obtained dynamically
from API responses.

Full-time document filtering includes ALL and FULL_TIME
requirements.

Part-time document filtering includes ALL and PART_TIME
requirements.

Requesting documents for a study mode without eligible offerings
returns HTTP 400.

### 16.4 Public Pagination

| Configuration | Value |
|---|---|
| Default page size | 20 |
| Maximum page size | 100 |
| Page parameter | page |
| Page size parameter | page_size |

Detailed endpoint specifications and frontend integration examples:

[Admission Management API Documentation](docs/ADMISSIONS_API.md)

## 17. Admission Notice PDF Management

Admission windows support an optional admission notice PDF.

### 17.1 Notice Upload

Upload endpoint:

```http
PATCH /api/admissions/manage/windows/{id}/
```

Content type:

```text
multipart/form-data
```

File field:

```text
admission_notice
```

Only Central Administrators can upload admission notices.

### 17.2 Upload Validation

- PDF extension required.
- Valid PDF header signature required.
- Empty files rejected.
- Maximum file size of 10 MB.

The admission notice upload field is write-only.

The API provides `has_admission_notice` to indicate that a file
reference has been assigned.

Physical file existence and additional file checks are performed
by the download endpoint.

### 17.3 Notice Downloads

Administrative download:

```http
GET /api/admissions/manage/windows/{id}/notice/
```

Public download:

```http
GET /api/admissions/windows/{id}/notice/
```

Administrative downloads require Central Administrator
authentication.

Valid admission notices can be downloaded publicly only for
published windows.

### 17.4 Download Security

Controlled download filename:

```text
RCSS_Admission_Notice_{id}.pdf
```

Response headers:

```http
Content-Type: application/pdf
Content-Disposition: attachment; filename="RCSS_Admission_Notice_15.pdf"
Cache-Control: private, no-store
X-Content-Type-Options: nosniff
```

Implemented file controls include:

- Authentication and authorization for management downloads.
- Public admission visibility enforcement.
- Controlled attachment filenames.
- Storage directory validation.
- Missing file handling.
- Stored PDF signature validation.
- Restricted raw storage path exposure.
- Direct media URL protection in local development.

Production web server configuration must preserve these access
restrictions.

## 18. Media Storage

The local media root is used for uploaded files.

```text
backend/
`-- media/
    |-- admissions/
    |   `-- notices/
    |       `-- YYYY/
    |           `-- MM/
    |
    `-- private/
        |-- applications/
        |-- generated_documents/
        |-- guides/
        `-- scholars/
```

Admission notice storage organizes files by year and month.

The private directories are intended for future application,
scholar, guide and generated document workflows.

Uploaded media is excluded from Git using the existing
`media/` ignore rule.

Media backups and database backups must be coordinated because
the database stores file references.

Private files must be served through authorized download
endpoints.

## 19. Recommended Admission Administration Workflow

```mermaid
flowchart TD
    A["Configure academic master data"] --> B["Create disabled admission window"]
    B --> C["Configure eligible offerings"]
    C --> D["Configure document requirements"]
    D --> E["Attach notice if required"]
    E --> F["Review configuration"]
    F --> G["Enable admission window"]
    G --> H["Public admission discovery"]
    G --> I["Withdraw when required"]
    I --> B
```

The administrator should review the admission configuration
before publishing a window.

Prospective applicants can retrieve published admission details,
eligible offerings, required document information and notices.

Actual application registration and submission workflows will
be implemented in subsequent development phases.

## 20. Automated Regression Testing

The backend provides permanent automated tests for academic
management and admission configuration.

### 20.1 Test Configuration

```text
config/test_settings.py
```

| Component | Test Configuration |
|---|---|
| Database engine | django.db.backends.sqlite3 |
| Database name | :memory: |
| File storage | Django InMemoryStorage |

The automated test environment is isolated from the SQL Server
development database and persistent uploaded media.

### 20.2 Verify Test Isolation

```powershell
python manage.py shell --settings=config.test_settings -c "from django.conf import settings; from django.core.files.storage import default_storage; print('Database engine:', settings.DATABASES['default']['ENGINE']); print('Database name:', settings.DATABASES['default']['NAME']); print('Storage backend:', default_storage.__class__.__name__)"
```

Expected output:

```text
Database engine: django.db.backends.sqlite3
Database name: :memory:
Storage backend: InMemoryStorage
```

### 20.3 Run Academic Tests

```powershell
python manage.py test apps.academics --settings=config.test_settings
```

### 20.4 Run Admission Tests

```powershell
python manage.py test apps.applications --settings=config.test_settings
```

### 20.5 Run Combined Regression Tests

```powershell
python manage.py test apps.academics apps.applications --settings=config.test_settings
```

### 20.6 Run Complete Backend Test Suite

```powershell
python manage.py test --settings=config.test_settings -v 2
```

Always use the isolated test configuration for the automated
regression suite.

### 20.7 Test Coverage and Results

Verified on 26 December 2026.

| Test Category | Passed | Failed |
|---|---:|---:|
| Academic API | 15 | 0 |
| Admission permissions | 18 | 0 |
| Admission windows | 18 | 0 |
| Admission offerings | 20 | 0 |
| Document requirements | 24 | 0 |
| Public admission APIs | 28 | 0 |
| Admission notice security | 24 | 0 |
| Admission lifecycle | 20 | 0 |
| Search, ordering and pagination | 16 | 0 |
| Total | 183 | 0 |

Admission module total:

```text
168 automated tests
```

Complete discovered backend suite:

```text
183 tests passed
0 failures
0 errors
```

### 20.8 Additional Manual Integration Testing

Manual API integration and database verification were performed
using:

- Windows PowerShell.
- Microsoft SQL Server.
- SQL Server Management Studio.
- Django management shell.
- Django REST Framework browsable API.
- HTTP requests with JWT authentication.
- SHA-256 file integrity verification.

Verified scenarios include:

- Authorized and unauthorized management access.
- Anonymous public admission access.
- Database relationship and uniqueness checks.
- Admission lifecycle and publication.
- Offering creation and validation.
- Document requirement configuration and validation.
- Admission notice upload and download.
- PDF content integrity.
- Withdrawal and restoration of published admissions.
- Direct media URL restrictions.
- Preservation of development data during automated tests.

SQLite regression tests complement the manual SQL Server
integration tests.

SQL Server-specific behaviour requires continued verification
when database models or migrations change.

## 21. PowerShell API Testing Utilities

A reusable local testing helper is provided at:

```text
scripts/api-session.ps1
```

Load the helper from the backend directory:

```powershell
. .\scripts\api-session.ps1
```

Verify that the Django development server is running.

```powershell
Test-PortalServer
```

Authenticate using a configured local portal account.

```powershell
$centralHeaders = Get-PortalHeaders "central_admin_test"
```

Retrieve the authenticated profile.

```powershell
Get-PortalProfile -Headers $centralHeaders
```

Retrieve the admission management window list.

```powershell
Invoke-RestMethod `
    -Method Get `
    -Uri $windowUrl `
    -Headers $centralHeaders
```

The referenced test username is an example account from the
local development environment.

Test accounts must be created separately in the relevant database.

Never hardcode account passwords or access tokens in scripts
or commit them to version control.

## 22. API Response Codes

| Status Code | Meaning |
|---|---|
| 200 | Successful retrieval or update |
| 201 | Successful resource creation |
| 400 | Invalid request or validation failure |
| 401 | Missing or invalid authentication |
| 403 | Insufficient permissions |
| 404 | Resource missing, unavailable or unpublished |
| 405 | HTTP method not allowed |

The frontend should handle field-specific errors and
`non_field_errors` returned by API validation.

## 23. SQL Server Migration Troubleshooting

A SQL Server compatibility issue was encountered during:

```text
token_blacklist.0008_migrate_to_bigautofield
```

SQL Server may reject changes to the `token_id` column because
of a dependent UNIQUE constraint.

### Historical Local Development Workaround

1. Stop the Django development server.
2. Back up the affected database.
3. Inspect constraints on `dbo.token_blacklist_blacklistedtoken`.
4. Identify the exact UNIQUE constraint associated with the
   migration failure.
5. With the affected database verified, temporarily remove the
   dependent constraint if required.
6. Run `python manage.py migrate` again.
7. Restore uniqueness on `token_id` if missing.
8. Verify primary keys, foreign keys and unique constraints.
9. Restart the server after verification.

Constraint names may differ between installations.

This workaround applies only to the identified migration
conflict and requires appropriate database administration care.

Reference:

https://github.com/jazzband/djangorestframework-simplejwt/issues/615

The migration was completed successfully in the local
development database.

Automated migration compatibility for fresh SQL Server
deployments remains to be addressed.

### Migration Verification Commands

```powershell
python manage.py check

python manage.py makemigrations --check --dry-run

python manage.py showmigrations

python manage.py migrate --plan
```

## 24. Planned Applicant and Account Onboarding

The following workflows describe the planned architecture for
subsequent implementation phases.

### 24.1 New Applicants and Scholars

1. Applicant discovers a published admission window.
2. Applicant registers using a personal email address.
3. Applicant verifies the email address.
4. Applicant creates and completes an online application.
5. Applicant uploads the required documents.
6. Applicant reviews and submits the application.
7. Central Administrator reviews the application.
8. Central Administrator approves or rejects the application.
9. Approved applications generate linked academic profiles.
10. Approved applicants enter the IT administration queue.
11. IT Administrator assigns the institutional email.
12. The existing approved applicant account is provisioned
    for institutional access.
13. Scholar receives a secure account activation link.
14. Scholar activates the institutional portal account.
15. Central Administrator manages research guide allocation.

Applicant profiles and authentication accounts will be
maintained through separate linked records.

Repeat applications for future admission batches and application
history preservation are planned.

Portal login registration and official academic registration
will be handled as separate institutional processes.

Final implementation details remain subject to institutional
requirements.

### 24.2 Research Guide Onboarding

1. Research guide information is collected.
2. Academic authorization is verified.
3. IT Administrator assigns the institutional email.
4. IT Administrator provisions the portal account.
5. Research Guide receives a secure activation link.
6. Research Guide activates the account.

Authorized manual account creation will also be supported.

### 24.3 Existing Scholar and Guide Import

Existing verified records will be supported through a dedicated
CSV or Excel import workflow.

Planned features include:

- Standard import templates.
- Required field validation.
- Duplicate detection.
- Import previews.
- Validation error reporting.
- Academic record verification.
- Account provisioning.
- Individual activation notifications.

## 25. Security and Deployment Considerations

### Implemented Security Controls

- Custom user model.
- JWT authentication.
- Refresh token blacklisting.
- Centralized role definitions.
- Role-based API authorization.
- Retired role filtering.
- Active account checks.
- Read-only public admission APIs.
- Academic record activation controls.
- Admission publication controls.
- Permanent deletion protection.
- Duplicate record validation.
- Explicit public serializer fields.
- PDF upload validation.
- Controlled PDF download responses.
- File storage path protection.
- Isolated automated test database.
- Isolated automated test file storage.

### Remaining Production Requirements

- Production secret management.
- HTTPS configuration.
- Secure database certificates.
- Production CORS and trusted origin configuration.
- Production allowed hosts configuration.
- Authentication rate limiting.
- Email verification and password recovery.
- Secure account activation.
- Object-level scholar-guide authorization.
- Comprehensive authentication regression testing.
- Malware scanning for uploaded documents.
- Additional PDF and document content validation.
- Production media access restrictions.
- Database and media backup procedures.
- Recovery planning.
- Operational monitoring and logging.
- Deployment environment configuration.

A valid PDF header signature cannot establish that an uploaded
file is safe.

Production deployment requires additional security hardening
and environment-specific verification.

## 26. Backend Development Status

### Core Infrastructure

- [x] Django backend initialization
- [x] Microsoft SQL Server integration
- [x] Custom user model
- [x] Database migrations
- [x] Django administration
- [x] Environment variable configuration
- [x] Isolated automated test configuration
- [ ] Fresh SQL Server deployment migration automation

### Authentication

- [x] JWT login
- [x] Current user API
- [x] User role retrieval
- [x] JWT token refresh
- [x] Logout API
- [x] Refresh token blacklisting
- [x] Manual authentication API testing
- [ ] Comprehensive authentication regression suite
- [ ] Applicant authentication
- [ ] Institutional email login
- [ ] Email verification
- [ ] Account activation
- [ ] Password recovery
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
- [ ] Object-level scholar-guide access control

### Academic Master Data

- [x] Department management
- [x] Research discipline management
- [x] Academic year management
- [x] Admission batch management
- [x] PhD regulation management
- [x] Study mode configuration
- [x] Search and filtering
- [x] Pagination
- [x] Academic API documentation
- [x] Academic automated regression testing

### Admission Management

- [x] Admission window configuration
- [x] Admission offering configuration
- [x] Document requirement configuration
- [x] Study mode-based document applicability
- [x] Administrative admission APIs
- [x] Read-only public admission APIs
- [x] Admission publication and withdrawal
- [x] Dynamic admission status
- [x] Opening and closing deadline validation
- [x] Department-discipline relationship validation
- [x] PDF admission notice upload
- [x] Administrative notice download
- [x] Public notice download
- [x] File size and extension validation
- [x] PDF integrity verification
- [x] Controlled PDF download security
- [x] Public search and filtering
- [x] Public ordering and pagination
- [x] Admission API documentation
- [x] Admission automated regression tests
- [x] Local SQL Server integration testing

### Application Processing

- [ ] Applicant registration
- [ ] Personal email verification
- [ ] Applicant dashboard
- [ ] Application form
- [ ] Draft application management
- [ ] Applicant document uploads
- [ ] Application preview
- [ ] Application submission
- [ ] Application reference generation
- [ ] Application status tracking
- [ ] Administrative application review
- [ ] Document verification
- [ ] Application approval and rejection
- [ ] Approved applicant onboarding handover

### Scholar and Guide Management

- [ ] Scholar profile management
- [ ] Research guide profile management
- [ ] Institutional account provisioning
- [ ] Secure account activation
- [ ] Bulk scholar import
- [ ] Bulk research guide import
- [ ] Research guide allocation
- [ ] Guide allocation history
- [ ] Academic regulation assignment

### Research Management

- [ ] Research document management
- [ ] Research milestone tracking
- [ ] Research progress reports
- [ ] Research meetings
- [ ] Academic review workflows
- [ ] Notifications
- [ ] Reporting and analytics
- [ ] Comprehensive audit logging

### Integration and Deployment

- [ ] Complete frontend API integration
- [ ] Production security configuration
- [ ] Database backup and recovery planning
- [ ] Media backup and recovery planning
- [ ] Deployment configuration
- [ ] Production deployment

## 27. Current Development Roadmap

| Development Stage | Status |
|---|---|
| Core backend infrastructure | Completed locally |
| Authentication and role authorization | Initial implementation completed |
| Academic master data | Implemented and tested |
| Admission Management | Implemented and tested |
| Admission public APIs | Implemented and tested |
| Admission API documentation | Completed |
| Applicant registration and authentication | Next stage |
| Application form and document uploads | Planned |
| Application review and approval | Planned |
| Scholar onboarding | Planned |
| Research guide allocation | Planned |
| Research progress management | Planned |
| Production deployment | Planned |

The current development milestone is the completion of the
Admission Management configuration module.

Applicant registration and authentication are the next major
implementation stage.

## 28. API Documentation

Frontend developers and integration engineers can refer to
the following documents.

| Module | Documentation |
|---|---|
| Academic Master Data | [Academic API Documentation](docs/ACADEMICS_API.md) |
| Admission Management | [Admission API Documentation](docs/ADMISSIONS_API.md) |

These documents provide endpoint specifications, authentication
requirements, permission rules, validation requirements,
pagination, filtering and frontend integration examples.

Frontend integration should use IDs returned dynamically by
the relevant APIs.

API examples may contain illustrative record IDs and dates.

## 29. Development Notice

The backend is currently intended for local development,
testing and controlled frontend integration.

Academic workflows, application review rules and official
registration procedures remain subject to institutional
confirmation.

The current verified regression suite contains 183 passing
automated tests, together with additional manual authentication
and SQL Server integration checks.

Production deployment requires further security hardening,
deployment configuration and institutional approval.

## 30. Project Summary

The Rajagiri PhD Portal is being developed as a modular
institutional research management system.

The implemented backend foundation includes:

- Microsoft SQL Server database integration.
- Secure JWT authentication.
- Centralized portal role management.
- Academic master data management.
- Admission configuration and publication.
- Public admission discovery.
- Configurable applicant document requirements.
- Controlled admission notice PDF management.
- Automated regression testing.
- API documentation for frontend integration.

Future modules will extend this foundation to manage applicant
registration, academic admission processing, scholar onboarding,
research supervision and institutional reporting.
