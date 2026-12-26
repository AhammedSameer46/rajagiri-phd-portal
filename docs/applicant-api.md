# Applicant API contract

This is the API the applicant frontend expects. Every call is made from `frontend/src/api/applicant.js`.
None of the `/api/applicant/` endpoints exist in the backend yet. This document is a proposal: if a URL or
field changes, only `applicant.js` and the pages that read that field need updating.

To switch from sample data to the real API, set `VITE_USE_MOCK=false` in `frontend/.env` and restart Vite.
In development, Vite forwards `/api` to `http://localhost:8000`.

## Conventions

- JSON with `snake_case` fields and trailing slashes, as in the existing academics API.
- Dates are `YYYY-MM-DD`. Timestamps are ISO 8601 in UTC.
- Endpoints marked **Auth** need `Authorization: Bearer <access>`.
- Lists are plain arrays, **not paginated**. The academics endpoints are paginated, so do not reuse that
  pagination class here.
- Application status is one of `DRAFT`, `SUBMITTED`, `UNDER_REVIEW`, `APPROVED`, `REJECTED`.
- Study mode is `FULL_TIME` or `PART_TIME`, as in `academics.StudyMode`.

### Errors

```json
{ "detail": "Message shown to the applicant", "code": "MACHINE_CODE", "errors": { "email": ["Message"] } }
```

`code` and `errors` are optional. The default Django REST Framework shape, `{ "email": ["Message"] }`, also works.

| Status | Code | Meaning |
| --- | --- | --- |
| 400 | `INVALID_TOKEN` | Email link is invalid, used or expired |
| 400 | `DOCUMENTS_MISSING` | Mandatory documents are missing at submission |
| 401 | `INVALID_CREDENTIALS` | Wrong email or password (login only) |
| 401 | | Access token missing or expired; the frontend refreshes it once and retries |
| 403 | `EMAIL_NOT_VERIFIED` | Password is correct but the email is not verified |
| 404 | `NOT_FOUND` | No such application, or it belongs to someone else |
| 409 | `NOT_EDITABLE` | The application is no longer a draft |
| 409 | `WINDOW_NOT_OPEN` | The admission window is not open |
| 409 | `DUPLICATE_APPLICATION` | The applicant already has an application for this batch |

### Rules the backend must enforce

The frontend checks are only for convenience. The backend must also:

- allow applicants to reach only their own applications and files;
- check the window dates, one application per batch, draft-only editing and all required fields;
- check the type (by content, not only by name) and size of every upload;
- return `EMAIL_NOT_VERIFIED` only when the password is correct;
- limit repeated login, registration, resend and forgot-password requests.

## Account

### `register({ email, password })`
`POST /api/applicant/auth/register/`

Request: `{ "email": "a@example.com", "password": "..." }`

Response `201`: `{ "email": "a@example.com", "message": "Verification email sent." }`

Sends an email linking to `/applicant/verify-email?token=<token>`.
If the email is already used, return `400` with `errors.email`.

### `login({ email, password })`
`POST /api/applicant/auth/login/`

Request: `{ "email": "a@example.com", "password": "..." }`

Response `200`:
```json
{ "access": "<jwt>", "refresh": "<jwt>", "applicant": { "id": 1, "email": "a@example.com" } }
```

### Token refresh and `logout()`
These use the existing endpoints:

- `POST /api/auth/refresh/` with `{ "refresh": "<jwt>" }` returns `{ "access": "<jwt>" }`
- `POST /api/auth/logout/` with `{ "refresh": "<jwt>" }`

### `verifyEmail(token)`
`POST /api/applicant/auth/verify-email/`

Request: `{ "token": "..." }`. Response `200`: `{ "email": "a@example.com", "message": "Email verified." }`

### `resendVerification(email)`
`POST /api/applicant/auth/resend-verification/`

Request: `{ "email": "a@example.com" }`. Response `200`: `{ "message": "..." }`, whether or not the account exists.

### `forgotPassword(email)`
`POST /api/applicant/auth/forgot-password/`

Request: `{ "email": "a@example.com" }`. Response `200`: `{ "message": "..." }`, whether or not the account exists.
Sends an email linking to `/applicant/reset-password?token=<token>`.

### `resetPassword({ token, password })`
`POST /api/applicant/auth/reset-password/`

Request: `{ "token": "...", "password": "..." }`. Response `200`: `{ "message": "Password changed." }`

### `activateAccount({ token, password })`
`POST /api/applicant/auth/activate-account/`

Used by an **approved** applicant to set the password for their new scholar account. The email links to
`/activate-account?token=<token>`.

Request: `{ "token": "...", "password": "..." }`. Response `200`: `{ "message": "Scholar account activated." }`

### `getProfile()`
`GET /api/applicant/profile/` (**Auth**)

Response `200`:
```json
{
  "id": 1,
  "email": "a@example.com",
  "full_name": "Sample Name",
  "completion_percent": 60,
  "personal": { "...": "same as Application.personal" },
  "contact": { "...": "same as Application.contact" }
}
```

## Admissions

### `getOpenAdmissions()`
`GET /api/applicant/admissions/` (**Auth**)

Returns open, upcoming **and** closed windows. The frontend works out the badge from the dates; both dates are included in the open period.

Response `200`:
```json
[
  {
    "id": 1,
    "name": "Second Intake",
    "academic_year_name": "2026-2027",
    "opens_on": "2026-12-01",
    "closes_on": "2026-12-31",
    "instructions": "Read the admission notice before you start.",
    "notice_url": "https://.../notice.pdf",
    "departments": [{ "id": 1, "name": "Social Work" }],
    "disciplines": [{ "id": 1, "name": "Social Work", "departments": [1] }],
    "study_modes": [{ "value": "FULL_TIME", "label": "Full-time" }]
  }
]
```

`id` is the admission batch ID. `academics.AdmissionBatch` currently has no opening date, closing date, notice,
instructions, department, discipline or study-mode fields, so these need adding. `notice_url` opens in a new tab
without a token, and may be `null`.

### `getFormOptions()`
`GET /api/applicant/form-options/` (**Auth**)

Response `200`:
```json
{
  "genders": [{ "value": "FEMALE", "label": "Female" }],
  "nationalities": [{ "value": "Indian", "label": "Indian" }],
  "states": [{ "value": "Kerala", "label": "Kerala" }],
  "qualification_levels": [{ "value": "PG", "label": "Master's degree" }],
  "grading_systems": [{ "value": "CGPA", "label": "CGPA", "default_maximum": 10 }]
}
```

`default_maximum` may be `null`.

### `getDocumentRequirements(batchId)`
`GET /api/applicant/admissions/{batch_id}/document-requirements/` (**Auth**)

Response `200`:
```json
[
  {
    "id": 6,
    "code": "NOC",
    "name": "No Objection Certificate (NOC)",
    "description": "From your employer, for part-time study.",
    "mandatory": true,
    "max_size_mb": 2,
    "accepted_types": ["application/pdf"],
    "accepted_extensions": [".pdf"],
    "study_modes": ["PART_TIME"]
  }
]
```

`study_modes: null` means the document applies to everyone.

## Applications

### Application object

```json
{
  "id": 1,
  "status": "DRAFT",
  "application_number": null,
  "current_step": 3,
  "created_at": "2026-12-20T09:00:00Z",
  "updated_at": "2026-12-21T09:00:00Z",
  "submitted_at": null,
  "batch": {
    "id": 1,
    "name": "Second Intake",
    "academic_year_name": "2026-2027",
    "opens_on": "2026-12-01",
    "closes_on": "2026-12-31"
  },
  "personal": {
    "full_name": "", "date_of_birth": "1996-04-18", "gender": "FEMALE", "nationality": "Indian"
  },
  "contact": {
    "mobile": "", "permanent_address": "", "same_as_permanent": false, "communication_address": "",
    "state": "Kerala", "district": "", "pin_code": "683104"
  },
  "qualifications": [
    {
      "id": "q1", "level": "PG", "degree": "MSW", "specialisation": "", "institution": "", "university": "",
      "year_of_passing": 2020, "grading_system": "CGPA", "marks_obtained": 8.1, "marks_maximum": 10
    }
  ],
  "research": {
    "batch_id": 1, "department_id": null, "discipline_id": null, "study_mode": "", "topic": "", "research_area": ""
  },
  "documents": [
    {
      "id": "d1", "requirement_id": 6, "file_name": "noc.pdf", "size": 240000,
      "content_type": "application/pdf", "uploaded_at": "2026-12-21T09:00:00Z"
    }
  ],
  "timeline": [{ "status": "DRAFT", "at": "2026-12-20T09:00:00Z", "note": "Application started." }],
  "decision": null,
  "activation": null
}
```

- All sections are always present. Unfilled text and dates are `""`; unfilled IDs are `null`.
- When `contact.same_as_permanent` is `true`, use `permanent_address` and ignore `communication_address`.
- `state`, `district` and `pin_code` describe the permanent address.
- `application_number` (for example `APP000001`) is set at submission.
- `decision` is `{ "decided_at": "...", "remarks": "..." }` for `APPROVED` and `REJECTED`.
- `activation` is `{ "instructions": ["Step one", "Step two"] }` for `APPROVED`.
- `timeline` is ordered from oldest to newest.

### `getApplications()`
`GET /api/applicant/applications/` (**Auth**). Response `200`: array of application objects, most recently updated first.

### `getApplication(id)`
`GET /api/applicant/applications/{id}/` (**Auth**). Response `200`: application object.

### `createApplication(batchId)`
`POST /api/applicant/applications/` (**Auth**)

Request: `{ "batch_id": 1 }`. Response `201`: application object. Pre-fill `personal` and `contact` from the profile if possible.

### `saveDraft(id, draft)`
`PATCH /api/applicant/applications/{id}/` (**Auth**)

Request: `personal`, `contact`, `qualifications`, `research` and `current_step`, in the shapes above.
Response `200`: application object.

Drafts may be incomplete, so accept empty and partly typed values. `qualifications` replaces the whole list; its
`id` values are created by the frontend. Changing `research.batch_id` moves the draft to another open batch.

### `submitApplication(id, { declarationAccepted })`
`POST /api/applicant/applications/{id}/submit/` (**Auth**)

Request: `{ "declaration_accepted": true }`. Response `200`: application object with `status: "SUBMITTED"`,
`application_number` and `submitted_at`. Validate the full application here.

### `downloadApplicationPdf(id)`
`GET /api/applicant/applications/{id}/pdf/` (**Auth**). Response `200`: `application/pdf`.

## Documents

### `uploadDocument(applicationId, requirementId, file)`
`POST /api/applicant/applications/{id}/documents/` (**Auth**)

Request: `multipart/form-data` with `requirement_id` and `file`. Response `201`: document object.
A new upload for the same requirement replaces the old file.

### `removeDocument(applicationId, documentId)`
`DELETE /api/applicant/applications/{id}/documents/{document_id}/` (**Auth**). Response `204`.

### `getDocumentFile(applicationId, documentId)`
`GET /api/applicant/applications/{id}/documents/{document_id}/file/` (**Auth**). Response `200`: the file, with its `Content-Type`.

## Notifications

### `getNotifications()`
`GET /api/applicant/notifications/` (**Auth**)

Response `200`, newest first:
```json
[
  {
    "id": "1-SUBMITTED",
    "title": "Application submitted",
    "body": "The Doctoral Centre has received your application.",
    "application_id": 1,
    "created_at": "2026-12-21T09:00:00Z",
    "is_read": false
  }
]
```

## Sample accounts (mock mode only)

All use the password `Applicant@1`.

| Email | Shows |
| --- | --- |
| `applicant@example.com` | A draft in the open window and a rejected application |
| `submitted@example.com` | A submitted application |
| `review@example.com` | An application under review |
| `approved@example.com` | An approved application |

Register any other email to start with an empty account. To test an upload failure, use a file whose name
contains `upload-fail`. To reset the sample data, delete `rcss.applicant.mock` from the browser's local storage.
