# Rajagiri PhD Scholar Portal

A web portal for the **Doctoral Centre** of Rajagiri College of Social Sciences (RCSS). It covers the main role-based workspaces of a PhD programme: applicants, scholars, research guides, centre administrators, department coordinators, authorised approvers and IT administrators.

> **Status: UI prototype.** The React front end is built with hard-coded sample data. The Django backend is planned but not started. The sign-in page does not authenticate anyone; it simply routes to the scholar dashboard. Do not use it with real scholar data.

## Repository layout

```
rajagiri-phd-portal/
├── frontend/   # React + Vite app (this is what runs today)
├── backend/    # Django REST API (planned)
├── .gitignore
└── README.md
```

## Tech stack

**Frontend**

- [React 19](https://react.dev/)
- [Vite](https://vite.dev/)
- [React Router 7](https://reactrouter.com/)
- [Tailwind CSS 3](https://tailwindcss.com/)
- [lucide-react](https://lucide.dev/) icons

**Backend (planned)**

- Python, Django and Django REST Framework
- PostgreSQL
- JWT authentication

## Getting started (frontend)

Requires Node.js 18 or newer.

```bash
git clone https://github.com/AhammedSameer46/rajagiri-phd-portal.git
cd rajagiri-phd-portal/frontend
npm install
npm run dev
```

Then open the local URL Vite prints (usually http://localhost:5173).

### Scripts (run inside `frontend/`)

| Command           | What it does                         |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Start the dev server                 |
| `npm run build`   | Create a production build in `dist/` |
| `npm run preview` | Preview the production build         |

## Workspaces and routes

| Role                   | Entry route                      | Pages                                                                                         |
| ---------------------- | -------------------------------- | --------------------------------------------------------------------------------------------- |
| Public / Applicant     | `/`, `/sign-in`, `/registration` | Home, sign-in, scholar registration, admissions support                                       |
| Scholar                | `/scholar`                       | Overview, profile, coursework & LMS, research progress, documents, calendar, resources, help  |
| Research guide         | `/guide`                         | Overview, my scholars, progress reviews, submissions, meeting notes, milestones               |
| Centre administrator   | `/centre`                        | Overview, scholars & guides, verification queue, calendar & notices, fees, reports            |
| Department coordinator | `/coordinator`                   | Dashboard                                                                                     |
| Authorised approver    | `/approver`                      | Dashboard                                                                                     |
| IT administrator       | `/it-admin`                      | Dashboard                                                                                     |

## Frontend structure

```
frontend/
├── public/images/       # Logo and campus image
└── src/
    ├── App.jsx          # Route definitions
    ├── main.jsx         # Entry point
    ├── index.css        # Tailwind layers
    ├── components/
    │   ├── PortalLayout.jsx  # Sidebar + top bar shell shared by all roles
    │   └── UI.jsx            # Shared UI building blocks
    ├── data/
    │   └── navigation.js     # Role navigation config
    └── pages/                # One file per screen
```

## Known limitations

- No real authentication or route protection; every route is open.
- No API or database yet; all content is static sample data.
- Forms (registration, uploads, reviews) do not submit anywhere.



## Contributing

1. Pull the latest `main` before you start.
2. Create a branch for your work, e.g. `git checkout -b feature/guide-reviews`.
3. Push the branch and open a pull request. Do not push directly to `main`.

## Branding

The RCSS name, logo and campus image in `frontend/public/images/` belong to Rajagiri College of Social Sciences. Make sure you have permission to publish them before making this repository public.

## License

No license has been chosen yet. Until one is added, all rights are reserved by the authors.