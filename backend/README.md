
## Backend Development

The Rajagiri PhD Portal backend provides authentication,
user management, database integration, and authorization
for the PhD research management system.

### Technology Stack

- Python 3.14.4
- Django 5.2
- Django REST Framework
- Microsoft SQL Server 2025
- SQL Server Management Studio (SSMS)
- Microsoft ODBC Driver 18 for SQL Server
- Simple JWT
- django-cors-headers
- python-dotenv

### Backend Setup

Prerequisites:

- Python
- Git
- Microsoft SQL Server
- Microsoft ODBC Driver 18 for SQL Server

Create a database named `RajagiriPhDPortal`
using SQL Server Management Studio.

From the project root, run:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

### Environment Variables

Create a `.env` file inside the backend folder.

```env
DJANGO_SECRET_KEY=your_generated_secret_key
```

Generate your own secret key using:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(50))"
```

Never commit the actual `.env` file or secret keys.

### Database Configuration

The current local development environment uses:

- Database: RajagiriPhDPortal
- Server: localhost
- Authentication: Windows Authentication
- Database engine: mssql
- Driver: ODBC Driver 18 for SQL Server

The local configuration trusts the server certificate.
Production environments must use properly validated
certificates and secure database configuration.

### Database Initialization

```powershell
python manage.py migrate
python manage.py setup_roles
python manage.py createsuperuser
```

See the SQL Server migration troubleshooting section
below if the blacklist migration fails.

### Run the Backend

```powershell
python manage.py check
python manage.py runserver
```

Backend URL:

http://127.0.0.1:8000/

Django Administration:

http://127.0.0.1:8000/admin/

The root URL currently has no application view.

### User Roles

The system uses Django Groups for seven portal roles:

1. Applicant
2. Scholar
3. Research Guide
4. Centre Administrator
5. Department Coordinator
6. Authorised Approver
7. IT Administrator

Role-based API permission enforcement is under development.

### Authentication API Endpoints

Base URL: http://127.0.0.1:8000/api/auth/

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /login/ | Obtain JWT tokens |
| POST | /refresh/ | Generate a new access token |
| GET | /me/ | Retrieve authenticated user and roles |
| POST | /logout/ | Revoke a refresh token |

Protected endpoints require the following header:

```http
Authorization: Bearer ACCESS_TOKEN
```

The current JWT configuration uses the default token
lifetimes:

- Access token: 5 minutes
- Refresh token: 1 day

Logout revokes the supplied refresh token.
Previously issued access tokens remain valid until expiry.

### SQL Server Migration Troubleshooting

A compatibility issue may occur during:

`token_blacklist.0008_migrate_to_bigautofield`

SQL Server may reject changes to the `token_id` column
because of a dependent UNIQUE constraint.

Local development workaround:

1. Stop the Django server.
2. Back up the database.
3. Inspect constraints on
   `dbo.token_blacklist_blacklistedtoken`.
4. Identify and temporarily remove the UNIQUE
   constraint on `token_id`.
5. Run `python manage.py migrate` again.
6. Restore uniqueness on `token_id` if missing.
7. Verify the primary key, foreign key and unique
   constraint before restarting the server.

Constraint names may differ between installations.

Reference:
https://github.com/jazzband/djangorestframework-simplejwt/issues/615

This workaround was manually tested in the local
development database. Automated migration compatibility
for fresh deployments remains to be addressed.

### Backend Development Status

- [x] Django backend initialization
- [x] Microsoft SQL Server integration
- [x] Custom user model
- [x] Database migrations
- [x] Django administration
- [x] Environment variable configuration
- [x] Seven user groups
- [x] JWT login
- [x] Current user API
- [x] User role retrieval
- [x] JWT token refresh
- [x] Logout API
- [x] Refresh token blacklisting
- [x] Manual authentication API testing
- [ ] Role-based access control
- [ ] Applicant registration API
- [ ] Email verification
- [ ] Password reset
- [ ] Research management modules
- [ ] Frontend API integration
- [ ] Automated API testing
- [ ] Production deployment configuration

The backend is currently intended for local development
and is not yet production-ready.
