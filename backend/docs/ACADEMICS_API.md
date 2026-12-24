# Rajagiri PhD Portal — Academic API Documentation

**Module:** Academic Master Data  
**Framework:** Django REST Framework  
**Authentication:** JWT Bearer Token  
**Environment:** Local Development  
**Development Phase:** 14

## 1. Base URL

```text
http://127.0.0.1:8000/api/
```

Academic API base URL:

```text
http://127.0.0.1:8000/api/academics/
```

All endpoint URLs require trailing slashes.

Frontend applications should configure the API base
URL through environment variables.

Example Vite environment variable:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

The frontend and backend must have compatible CORS
configuration when running on different origins.

## 2. Authentication

### Login

```http
POST /api/auth/login/
```

Request body:

```json
{
    "username": "your_username",
    "password": "your_password"
}
```

Successful response — HTTP 200:

```json
{
    "refresh": "<refresh_token>",
    "access": "<access_token>"
}
```

### Authorization header

All protected requests must include:

```http
Authorization: Bearer <access_token>
```

JSON requests should include:

```http
Content-Type: application/json
```

### Current user

```http
GET /api/auth/me/
```

Example response:

```json
{
    "id": 4,
    "username": "central_admin_test",
    "email": "",
    "first_name": "",
    "last_name": "",
    "roles": [
        "Central Administrator"
    ]
}
```

### Refresh access token

```http
POST /api/auth/refresh/
```

```json
{
    "refresh": "<refresh_token>"
}
```

### Logout

```http
POST /api/auth/logout/
```

```json
{
    "refresh": "<refresh_token>"
}
```

The frontend should clear authentication state after
logout. Previously issued access tokens can remain
valid until expiration.

Never expose tokens in URLs or application logs.

## 3. Role-Based Access

| Capability | Central Admin | IT Admin | Research Guide | Scholar |
|---|---|---|---|---|
| View active records | Yes | Yes | Yes | Yes |
| View inactive records | Yes | No | No | No |
| Create records | Yes | No | No | No |
| Update records | Yes | No | No | No |
| Deactivate records | Yes | No | No | No |
| Reactivate records | Yes | No | No | No |
| Permanently delete | No | No | No | No |

The frontend should conditionally display management
controls based on the authenticated user's roles.

The backend independently enforces authorization.

## 4. Department API

### Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/academics/departments/ | List departments |
| POST | /api/academics/departments/ | Create department |
| GET | /api/academics/departments/{id}/ | Retrieve department |
| PUT | /api/academics/departments/{id}/ | Replace department |
| PATCH | /api/academics/departments/{id}/ | Update department |

### Create department

```json
{
    "code": "COM",
    "name": "Commerce",
    "is_active": true
}
```

### Example response — HTTP 201

```json
{
    "id": 1,
    "code": "COM",
    "name": "Commerce",
    "is_active": true,
    "created_at": "2026-12-24T10:00:00+05:30",
    "updated_at": "2026-12-24T10:00:00+05:30"
}
```

### Validation

| Field | Requirement |
|---|---|
| code | Required, unique, maximum 20 characters |
| name | Required, unique, maximum 150 characters |
| is_active | Boolean, defaults to true |

### Update department

```http
PATCH /api/academics/departments/1/
```

```json
{
    "name": "Department of Commerce"
}
```

## 5. Research Discipline API

### Endpoints

| Method | Endpoint |
|---|---|
| GET | /api/academics/disciplines/ |
| POST | /api/academics/disciplines/ |
| GET | /api/academics/disciplines/{id}/ |
| PUT | /api/academics/disciplines/{id}/ |
| PATCH | /api/academics/disciplines/{id}/ |

### Create research discipline

```json
{
    "code": "FIN",
    "name": "Finance",
    "departments": [1, 2],
    "is_active": true
}
```

### Validation

| Field | Requirement |
|---|---|
| code | Required, unique, maximum 20 characters |
| name | Required, unique, maximum 150 characters |
| departments | Non-empty array of department IDs |
| is_active | Boolean |

Duplicate department IDs are rejected.

New relationships with inactive departments are rejected.

### Filter disciplines by department

```http
GET /api/academics/disciplines/?department=1
```

### Update department relationships

```http
PATCH /api/academics/disciplines/1/
```

```json
{
    "departments": [1, 3]
}
```

The supplied array replaces the existing department
selection. Include every department that should remain
associated with the discipline.

### Frontend requirements

- Use a multi-select control for discipline administration.
- Use department IDs as submitted values.
- Display department names to users.
- Retrieve disciplines according to the selected department.
- Future scholar registration should allow one department
  per scholar.

## 6. Academic Year API

### Endpoints

| Method | Endpoint |
|---|---|
| GET | /api/academics/academic-years/ |
| POST | /api/academics/academic-years/ |
| GET | /api/academics/academic-years/{id}/ |
| PUT | /api/academics/academic-years/{id}/ |
| PATCH | /api/academics/academic-years/{id}/ |

### Create academic year

```json
{
    "name": "2026-2027",
    "start_date": "2026-06-01",
    "end_date": "2027-05-31",
    "is_active": true
}
```

### Validation

- Academic year name must be unique.
- Maximum name length is 20 characters.
- Dates must use YYYY-MM-DD format.
- End date must be later than start date.

Deactivating an academic year hides its admission batches
from non-Central Administrator users while preserving their
individual activation statuses.

## 7. Admission Batch API

### Endpoints

| Method | Endpoint |
|---|---|
| GET | /api/academics/admission-batches/ |
| POST | /api/academics/admission-batches/ |
| GET | /api/academics/admission-batches/{id}/ |
| PUT | /api/academics/admission-batches/{id}/ |
| PATCH | /api/academics/admission-batches/{id}/ |

### Create admission batch

```json
{
    "name": "July 2026",
    "academic_year": 1,
    "admission_date": "2026-07-01",
    "is_active": true
}
```

### Example response

```json
{
    "id": 1,
    "name": "July 2026",
    "academic_year": 1,
    "academic_year_name": "2026-2027",
    "admission_date": "2026-07-01",
    "is_active": true,
    "created_at": "2026-12-24T10:00:00+05:30",
    "updated_at": "2026-12-24T10:00:00+05:30"
}
```

### Filter by academic year

```http
GET /api/academics/admission-batches/?academic_year=1
```

### Validation

- Batch name is required.
- Maximum name length is 100 characters.
- Academic year ID is required.
- Batch names must be unique within an academic year.
- Identical batch names can exist across different years.
- Admission date is optional.
- New batches cannot reference inactive academic years.

The academic_year_name field is read-only.

## 8. Regulation API

### Endpoints

| Method | Endpoint |
|---|---|
| GET | /api/academics/regulations/ |
| POST | /api/academics/regulations/ |
| GET | /api/academics/regulations/{id}/ |
| PUT | /api/academics/regulations/{id}/ |
| PATCH | /api/academics/regulations/{id}/ |

### Create regulation

```json
{
    "code": "REG2024",
    "name": "PhD Regulations 2024",
    "effective_from": "2024-06-01",
    "effective_to": null,
    "description": "Example regulation",
    "is_active": true
}
```

### Validation

- Code must be unique.
- Maximum code length is 30 characters.
- Maximum name length is 200 characters.
- Effective start date is required.
- Effective end date is optional.
- End date cannot precede the effective start date.
- Description is optional.

The activation status is currently managed independently
of the regulation's effective dates.

## 9. Study Mode API

```http
GET /api/academics/study-modes/
```

Response — HTTP 200:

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

Study modes are read-only and unpaginated.

Display the label in dropdowns and retain the value
for future form submissions.

## 10. Activation and Deactivation

All five database-backed academic resources support
activation and deactivation through PATCH requests.

### Deactivate

```json
{
    "is_active": false
}
```

### Reactivate

```json
{
    "is_active": true
}
```

Only the Central Administrator can perform these
operations.

The frontend should provide confirmation dialogs before
deactivation and reactivation.

Permanent deletion controls should not be displayed.

## 11. Search and Ordering

### Search examples

```http
GET /api/academics/departments/?search=Commerce

GET /api/academics/disciplines/?search=Finance

GET /api/academics/academic-years/?search=2026

GET /api/academics/admission-batches/?search=July

GET /api/academics/regulations/?search=2024
```

### Ordering examples

```http
GET /api/academics/departments/?ordering=name

GET /api/academics/departments/?ordering=-name

GET /api/academics/admission-batches/?ordering=-admission_date

GET /api/academics/regulations/?ordering=-effective_from
```

Prefix an ordering field with a minus sign for descending
order.

### Supported ordering fields

| Resource | Fields |
|---|---|
| Departments | id, code, name, created_at, updated_at |
| Disciplines | id, code, name, created_at |
| Academic years | id, name, start_date, end_date, created_at |
| Admission batches | id, name, admission_date, created_at |
| Regulations | id, code, name, effective_from, effective_to, created_at |

### Active status filtering

```http
GET /api/academics/departments/?is_active=true

GET /api/academics/departments/?is_active=false
```

Status filtering is available to Central Administrators.

Other roles receive active records only.

## 12. Pagination

The five database-backed resources return paginated
responses.

| Parameter | Description |
|---|---|
| page | Requested page number |
| page_size | Number of records per page |
| Default page size | 20 |
| Maximum page size | 100 |

Example:

```http
GET /api/academics/departments/?page=1&page_size=10
```

Example response:

```json
{
    "count": 1,
    "next": null,
    "previous": null,
    "results": [
        {
            "id": 1,
            "code": "COM",
            "name": "Commerce",
            "is_active": true,
            "created_at": "2026-12-24T10:00:00+05:30",
            "updated_at": "2026-12-24T10:00:00+05:30"
        }
    ]
}
```

Frontend tables should read records from `results`.

Dropdowns requiring all available records must account
for pagination and retrieve remaining pages when needed.

## 13. Error Handling

| HTTP Status | Meaning | Frontend behaviour |
|---|---|---|
| 200 | Success | Display returned data |
| 201 | Created | Display success and refresh data |
| 400 | Validation error | Display field-specific errors |
| 401 | Authentication required | Attempt token refresh or request login |
| 403 | Permission denied | Display access denied |
| 404 | Record unavailable or invalid page | Display appropriate message |
| 405 | Unsupported method | Check requested operation |
| 500 | Server error | Display generic error message |

### Duplicate field example

```json
{
    "code": [
        "department with this code already exists."
    ]
}
```

### Date validation example

```json
{
    "end_date": [
        "End date must be after the start date."
    ]
}
```

### Permission denied example

```json
{
    "detail": "You do not have permission to perform this academic operation."
}
```

### Authentication error example

```json
{
    "detail": "Authentication credentials were not provided."
}
```

Handle `non_field_errors` for validation errors involving
multiple fields.

## 14. Frontend Integration Example

The following example uses the JavaScript Fetch API.

```javascript
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export async function getDepartments(accessToken) {
    const response = await fetch(
        `${API_BASE_URL}/academics/departments/`,
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${accessToken}`
            }
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.detail || "Unable to retrieve departments"
        );
    }

    return data;
}
```

Example usage:

```javascript
const data = await getDepartments(accessToken);

const departments = data.results;
const totalRecords = data.count;
```

The application should implement centralized token
refresh and error handling before production deployment.

## 15. Recommended Frontend Components

### Central Administrator

- Academic settings dashboard.
- Department management table.
- Research discipline management table.
- Academic year management table.
- Admission batch management table.
- Regulation management table.
- Creation and editing forms.
- Activation and deactivation confirmation dialogs.
- Search, filtering and pagination controls.

### Other portal roles

- Read-only academic information.
- Active academic dropdown values.
- Role-appropriate navigation.
- No academic modification controls.

## 16. Integration Notes

- API field names use snake_case.
- Dates use YYYY-MM-DD.
- Timestamps include timezone information.
- Boolean values use true and false.
- Foreign keys use numeric IDs.
- Many-to-many relationships use arrays of IDs.
- IDs and timestamps are server-managed.
- All example records are illustrative development data.
- Public application form endpoints are planned separately.
- All current academic endpoints require authentication.