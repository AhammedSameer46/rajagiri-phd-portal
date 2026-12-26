
# Admission Management API

Rajagiri PhD Scholar Management Portal

## 1. Overview

The Admission Management module allows the Central Administrator
to configure PhD admission windows, research offerings, document
requirements and admission notice PDFs.

Public APIs provide published admission information to prospective
applicants without requiring authentication.

This module covers admission configuration and public discovery.
Applicant account registration, application submission, document
verification and admission approval are separate implementation stages.

## 2. Base URL

Local development:

```text
http://127.0.0.1:8000/api
```

Admission API:

```text
/api/admissions/
```

Management API:

```text
/api/admissions/manage/
```

Production URLs should be configured through the frontend environment
configuration.

## 3. Authentication and Authorization

Management endpoints require a valid JWT access token and the
Central Administrator role.

```http
Authorization: Bearer <access_token>
```

Access tokens can be obtained through:

```text
POST /api/auth/login/
```

The authenticated user's profile and roles can be retrieved through:

```text
GET /api/auth/me/
```

### Permission Matrix

| Role | Public Access | Management Read | Management Write | Permanent Delete |
|---|---|---|---|---|
| Central Administrator | Yes | Yes | Yes | No |
| IT Administrator | Yes | No | No | No |
| Research Guide | Yes | No | No | No |
| Scholar | Yes | No | No | No |
| Unauthenticated Visitor | Yes | No | No | No |

Public endpoints support GET, HEAD and OPTIONS.

Administrative records can be disabled or deactivated while preserving
their database relationships.

## 4. Admission Lifecycle

An admission window has a dynamically calculated status.

| Status | Description |
|---|---|
| DISABLED | Administratively disabled, or related batch or academic year is inactive |
| UPCOMING | Enabled and current time is before the opening date |
| OPEN | Current time is within the admission period |
| CLOSED | Current time is at or after the closing date |

The opening boundary is inclusive.

The closing boundary is exclusive.

```text
opens_at <= current_time < closes_at
```

Published upcoming and closed admissions remain publicly visible.

A window must be enabled, belong to an active admission batch and
academic year, and contain at least one eligible offering before it
appears in public admission queries.

An offering is eligible when:

- The offering is active.
- Its department is active.
- Its research discipline is active.
- The research discipline belongs to the selected department.

`is_available` additionally indicates whether the admission window
is currently open.

The frontend should use `is_open` and `is_available` to determine
whether to display an available application action.

Actual application submission eligibility must be enforced by the
future application submission API.

## 5. Date and Time Configuration

The backend uses timezone-aware datetime values.

Configured timezone:

```text
Asia/Kolkata
```

API datetime values follow the ISO 8601 format.

Example:

```text
2027-01-01T09:00:00+05:30
```

The database stores timezone-aware values and API responses provide
the configured timezone representation.

The frontend should preserve timezone information when receiving,
displaying and submitting admission dates.

## 6. Management Endpoints

### Admission Windows

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /admissions/manage/windows/ | List windows |
| POST | /admissions/manage/windows/ | Create window |
| GET | /admissions/manage/windows/{id}/ | Retrieve window |
| PUT | /admissions/manage/windows/{id}/ | Replace window configuration |
| PATCH | /admissions/manage/windows/{id}/ | Update selected fields |
| GET | /admissions/manage/windows/{id}/notice/ | Download admission notice |

All endpoints in this document are relative to the `/api` base path.

### Create Admission Window

```http
POST /api/admissions/manage/windows/
```

Example request:

```json
{
    "title": "PhD Admissions - January 2027",
    "admission_batch": 2,
    "opens_at": "2027-01-01T09:00:00+05:30",
    "closes_at": "2027-01-31T23:59:00+05:30",
    "instructions": "Complete the online application before the deadline.",
    "is_enabled": false
}
```

Success status:

```text
201 Created
```

Admission batch IDs must be obtained from the Academic API.
The IDs in these examples are illustrative.

### Admission Window Validation

- Title is required.
- Title must not exceed 200 characters.
- Title must be unique within the admission batch.
- Admission batch must exist and be active.
- The related academic year must be active.
- Closing time must be later than opening time.
- New windows must be created in a disabled state.
- At least one eligible offering is required before enabling a window.
- Creator and updater audit fields are managed by the backend.

### Publish Admission Window

```http
PATCH /api/admissions/manage/windows/{id}/
```

```json
{
    "is_enabled": true
}
```

### Withdraw Admission Window

```http
PATCH /api/admissions/manage/windows/{id}/
```

```json
{
    "is_enabled": false
}
```

Disabling a window removes it from public discovery while preserving
its offerings, document requirements, notice and audit information.

### Window Query Parameters

| Parameter | Description |
|---|---|
| admission_batch | Filter by admission batch ID |
| academic_year | Filter by academic year ID |
| is_enabled | Filter by true or false |

Example:

```http
GET /api/admissions/manage/windows/?is_enabled=true
```

## 7. Admission Offerings

An admission offering associates an admission window with a
department, research discipline and study mode.

### Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /admissions/manage/offerings/ | List offerings |
| POST | /admissions/manage/offerings/ | Create offering |
| GET | /admissions/manage/offerings/{id}/ | Retrieve offering |
| PUT | /admissions/manage/offerings/{id}/ | Replace offering |
| PATCH | /admissions/manage/offerings/{id}/ | Update offering |

### Supported Study Modes

| Value | Display |
|---|---|
| FULL_TIME | Full-time |
| PART_TIME | Part-time |

### Create Offering

```http
POST /api/admissions/manage/offerings/
```

```json
{
    "admission_window": 15,
    "department": 1,
    "research_discipline": 1,
    "study_mode": "FULL_TIME",
    "is_active": true
}
```

Success status:

```text
201 Created
```

### Offering Validation

- Admission window must exist.
- Department and research discipline must exist.
- Active offerings require an active department and discipline.
- The discipline must belong to the selected department.
- Study mode must be valid.
- Duplicate window, department, discipline and study mode
  combinations are prohibited.
- The last eligible offering of an enabled window is protected
  against removal through deactivation.

### Deactivate Offering

```http
PATCH /api/admissions/manage/offerings/{id}/
```

```json
{
    "is_active": false
}
```

### Offering Query Parameters

| Parameter | Description |
|---|---|
| admission_window | Admission window ID |
| department | Department ID |
| research_discipline | Research discipline ID |
| study_mode | FULL_TIME or PART_TIME |
| is_active | true or false |

Example:

```http
GET /api/admissions/manage/offerings/?admission_window=15&is_active=true
```

## 8. Document Requirements

Document requirements define the files that applicants must submit
for a particular admission window and study mode.

### Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /admissions/manage/document-requirements/ | List requirements |
| POST | /admissions/manage/document-requirements/ | Create requirement |
| GET | /admissions/manage/document-requirements/{id}/ | Retrieve requirement |
| PUT | /admissions/manage/document-requirements/{id}/ | Replace requirement |
| PATCH | /admissions/manage/document-requirements/{id}/ | Update requirement |

### Document Applicability

| Value | Description |
|---|---|
| ALL | Applicable to all applicants |
| FULL_TIME | Applicable to full-time applicants |
| PART_TIME | Applicable to part-time applicants |

### Create Document Requirement

```http
POST /api/admissions/manage/document-requirements/
```

```json
{
    "admission_window": 15,
    "name": "PG Degree Certificate",
    "description": "Upload your postgraduate degree certificate.",
    "is_required": true,
    "applicable_to": "ALL",
    "allow_pdf": true,
    "allow_jpg": false,
    "allow_png": false,
    "max_size_mb": 5,
    "display_order": 1,
    "is_active": true
}
```

Success status:

```text
201 Created
```

### Document Validation

- Admission window must exist.
- Document name is required.
- Document name must be unique within the admission window.
- At least one supported file format must be enabled.
- Maximum file size must be between 1 and 20 MB.
- Display order must be greater than or equal to zero.
- Applicability must be a supported choice.

The backend automatically calculates:

- allowed_extensions
- max_size_bytes
- applicable_to_display

These fields are read-only.

File size calculations use:

```text
max_size_bytes = max_size_mb * 1024 * 1024
```

Enabling JPG permits both jpg and jpeg extensions.

These settings describe applicant file requirements. Validation of
actual applicant uploads belongs to the application submission module.

### Document Query Parameters

| Parameter | Description |
|---|---|
| admission_window | Admission window ID |
| applicable_to | ALL, FULL_TIME or PART_TIME |
| is_required | true or false |
| is_active | true or false |

Example:

```http
GET /api/admissions/manage/document-requirements/?admission_window=15&is_active=true
```

## 9. Public Admission APIs

Public endpoints do not require JWT authentication.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /admissions/windows/ | List published admissions |
| GET | /admissions/windows/{id}/ | Retrieve published admission |
| GET | /admissions/windows/{id}/offerings/ | Retrieve eligible offerings |
| GET | /admissions/windows/{id}/document-requirements/ | Retrieve active document requirements |
| GET | /admissions/windows/{id}/notice/ | Download published admission notice |

Disabled or unpublished windows return HTTP 404 through their public
detail and nested endpoints.

### Public Admission Window Response

Example:

```json
{
    "id": 15,
    "title": "PhD Admissions - January 2027",
    "admission_batch_name": "January 2027",
    "academic_year_name": "2026-2027",
    "opens_at": "2027-01-01T09:00:00+05:30",
    "closes_at": "2027-01-31T23:59:00+05:30",
    "instructions": "Complete the application before the deadline.",
    "status": "OPEN",
    "is_open": true,
    "has_admission_notice": true
}
```

These status values illustrate a response during the admission period.

### Public Offering Response

```json
{
    "id": 14,
    "department": 1,
    "department_name": "Commerce",
    "department_code": "COM",
    "research_discipline": 1,
    "research_discipline_name": "Finance",
    "research_discipline_code": "FIN",
    "study_mode": "FULL_TIME",
    "study_mode_display": "Full-time",
    "is_available": true
}
```

### Public Document Requirement Response

```json
{
    "id": 18,
    "name": "PG Degree Certificate",
    "description": "Upload your postgraduate degree certificate.",
    "is_required": true,
    "applicable_to": "ALL",
    "applicable_to_display": "All applicants",
    "allowed_extensions": [
        "pdf"
    ],
    "max_size_mb": 5,
    "max_size_bytes": 5242880,
    "display_order": 3
}
```

Public serializers exclude internal audit fields, raw storage paths
and administrative activation flags.

## 10. Public Search and Filtering

### Admission Search

Public admission lists support searching by:

- Admission window title
- Admission batch name
- Academic year name

```http
GET /api/admissions/windows/?search=January%202027
```

Search is case-insensitive.

Search results exclude unpublished windows.

### Offering Filtering

Supported parameters:

- department
- research_discipline
- study_mode

Example:

```http
GET /api/admissions/windows/15/offerings/?department=1&study_mode=FULL_TIME
```

Combined filters can be used to retrieve eligible combinations.

Invalid study modes or malformed identifier filters return HTTP 400.

### Document Filtering

```http
GET /api/admissions/windows/15/document-requirements/?study_mode=FULL_TIME
```

Full-time applicants receive active document requirements with
applicability ALL or FULL_TIME.

Part-time applicants receive active document requirements with
applicability ALL or PART_TIME.

A study mode without eligible offerings for the selected window
returns HTTP 400.

If no study mode is provided, active document requirements for all
applicability categories are returned.

## 11. Ordering

Public admission windows are ordered by:

1. Opening date, descending.
2. Record ID, descending.

Public admission offerings are ordered by:

1. Department name.
2. Research discipline name.
3. Study mode.
4. Record ID.

Public document requirements are ordered by:

1. Display order.
2. Document name.
3. Record ID.

## 12. Pagination

Public list endpoints return paginated responses.

| Setting | Value |
|---|---|
| Default page size | 20 |
| Maximum page size | 100 |
| Page parameter | page |
| Page size parameter | page_size |

Example:

```http
GET /api/admissions/windows/?page=1&page_size=10
```

Example empty response:

```json
{
    "count": 0,
    "next": null,
    "previous": null,
    "results": []
}
```

The frontend should use `count` for the total number of matching
records and `results` for records on the current page.

The `next` and `previous` values indicate whether additional pages
are available.

Invalid or nonexistent page numbers return HTTP 404.

## 13. Admission Notice PDF Upload

Only Central Administrators can upload admission notice files.

```http
PATCH /api/admissions/manage/windows/{id}/
```

Content type:

```text
multipart/form-data
```

Form field:

```text
admission_notice
```

### Upload Validation

- Only PDF file extensions are permitted.
- File must contain a valid PDF header signature.
- Empty files are rejected.
- Maximum notice size is 10 MB (10 * 1024 * 1024 bytes).

The upload field is write-only.

The API returns `has_admission_notice` to indicate that a notice
reference is assigned.

This flag does not guarantee that the referenced physical file
still exists. The download endpoint performs additional checks.

### JavaScript Upload Example

```javascript
const formData = new FormData();

formData.append("admission_notice", selectedFile);

const response = await fetch(
    `${API_BASE_URL}/admissions/manage/windows/${windowId}/`,
    {
        method: "PATCH",
        headers: {
            Authorization: `Bearer ${accessToken}`,
        },
        body: formData,
    }
);

if (!response.ok) {
    const errors = await response.json();
    throw new Error(JSON.stringify(errors));
}

const updatedWindow = await response.json();
```

The browser must generate the multipart Content-Type header and
boundary automatically.

## 14. Admission Notice Download

### Administrative Download

```http
GET /api/admissions/manage/windows/{id}/notice/
```

Requires Central Administrator authentication.

Administrators can retrieve a valid notice belonging to a disabled
window.

### Public Download

```http
GET /api/admissions/windows/{id}/notice/
```

Requires a publicly visible admission window and an available,
valid notice file.

Controlled download filename:

```text
RCSS_Admission_Notice_{id}.pdf
```

Example:

```text
RCSS_Admission_Notice_15.pdf
```

### Download Security Headers

```http
Content-Type: application/pdf
Content-Disposition: attachment; filename="RCSS_Admission_Notice_15.pdf"
Cache-Control: private, no-store
X-Content-Type-Options: nosniff
```

Raw disk paths and original storage filenames are excluded from
admission API responses.

The frontend must use the controlled download endpoint instead of
constructing a direct media URL.

Missing files, invalid stored PDF signatures and unexpected storage
locations are rejected.

### Public Download Example

```javascript
const noticeUrl =
    `${API_BASE_URL}/admissions/windows/${windowId}/notice/`;

window.location.assign(noticeUrl);
```

## 15. HTTP Response Codes

| Status | Meaning |
|---|---|
| 200 OK | Successful retrieval or update |
| 201 Created | Successful creation |
| 400 Bad Request | Invalid input or query parameters |
| 401 Unauthorized | Authentication required or invalid token |
| 403 Forbidden | User lacks the required permission |
| 404 Not Found | Resource missing or hidden from public access |
| 405 Method Not Allowed | Unsupported HTTP operation |

Permanent deletion is prohibited. Depending on permission and
routing, prohibited operations may return HTTP 403 or 405.

### Validation Error Example

```json
{
    "max_size_mb": [
        "Ensure this value is less than or equal to 20."
    ]
}
```

### Duplicate Offering Example

```json
{
    "non_field_errors": [
        "The fields admission_window, department, research_discipline, study_mode must make a unique set."
    ]
}
```

The frontend should support both field-specific validation errors
and non-field errors.

## 16. Recommended Administrative Workflow

1. Configure the academic year and admission batch.
2. Configure departments and research disciplines.
3. Create an admission window in a disabled state.
4. Configure eligible admission offerings.
5. Configure document requirements.
6. Upload an admission notice if required.
7. Review the complete admission configuration.
8. Enable the admission window.
9. Verify the public admission listing.
10. Withdraw or update the window when necessary.

## 17. Recommended Frontend Applicant Workflow

1. Retrieve published admission windows.
2. Display the admission title, status and dates.
3. Retrieve the selected admission window.
4. Offer the admission notice download when assigned.
5. Retrieve eligible departments and research offerings.
6. Allow selection of an available study mode.
7. Retrieve the applicable document requirements.
8. Display mandatory documents and file size restrictions.
9. Use the admission availability fields when enabling application
   actions.

Applicant registration and actual application submission endpoints
will be documented in a subsequent development phase.

## 18. Automated Testing

The admission module contains 168 automated tests.

| Test Category | Tests |
|---|---:|
| Admission permissions | 18 |
| Admission windows | 18 |
| Admission offerings | 20 |
| Document requirements | 24 |
| Public admission APIs | 28 |
| Admission notice security | 24 |
| Admission lifecycle | 20 |
| Search, ordering and pagination | 16 |
| Total | 168 |

The combined academic and admission regression suite contains
183 tests.

Verified on 26 December 2026:

```text
Tests passed: 183
Tests failed: 0
```

### Run Admission Tests

```powershell
python manage.py test apps.applications --settings=config.test_settings
```

### Run Complete Backend Tests

```powershell
python manage.py test --settings=config.test_settings
```

The test configuration uses an isolated SQLite database and
in-memory file storage.

## 19. Security and Deployment Considerations

Implemented controls include:

- JWT-based management authentication.
- Role-based management authorization.
- Read-only public APIs.
- Admission visibility restrictions.
- Permanent deletion protection.
- Duplicate configuration prevention.
- PDF extension, size and header validation.
- Controlled admission notice downloads.
- Public serializer field restrictions.

Before production deployment, review the deployment environment,
media access restrictions, HTTPS, secret management, upload limits,
malware scanning and PDF content validation.

A PDF header signature alone cannot establish that a file is safe.

The automated regression suite and local SQL Server integration tests
provide a development verification baseline.

## 20. Module Status

Admission Management configuration and public discovery: implemented.

Applicant registration and authentication: upcoming.

Application submission and applicant document uploads: upcoming.

Admission review and approval workflow: upcoming.

Scholar onboarding and research guide allocation: subsequent modules.
