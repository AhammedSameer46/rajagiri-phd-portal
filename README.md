# Rajagiri PhD Scholar Portal

A React front-end prototype of the **Doctoral Centre portal** for Rajagiri College of Social Sciences (RCSS). It covers the main role-based workspaces of a PhD programme: applicants, scholars, research guides, centre administrators, department coordinators, authorised approvers and IT administrators.

> **Status: UI prototype.** All data is hard-coded and there is no backend. The sign-in page does not authenticate anyone; it simply routes to the scholar dashboard. Do not use it with real scholar data.

## Tech stack

- [React 19](https://react.dev/)
- [Vite](https://vite.dev/)
- [React Router 7](https://reactrouter.com/)
- [Tailwind CSS 3](https://tailwindcss.com/)
- [lucide-react](https://lucide.dev/) icons

## Getting started

Requires Node.js 18 or newer.

```bash
git clone https://github.com/<your-username>/rajagiri-phd-portal.git
cd rajagiri-phd-portal
npm install
npm run dev
```

Then open the local URL Vite prints (usually http://localhost:5173).

### Scripts

| Command           | What it does                        |
| ----------------- | ----------------------------------- |
| `npm run dev`     | Start the dev server                |
| `npm run build`   | Create a production build in `dist/`|
| `npm run preview` | Preview the production build        |

## Workspaces and routes

| Role                    | Entry route    | Pages                                                                 |
| ----------------------- | -------------- | --------------------------------------------------------------------- |
| Public / Applicant      | `/`, `/sign-in`, `/registration` | Home, sign-in, scholar registration, admissions support |
| Scholar                 | `/scholar`     | Overview, profile, coursework & LMS, research progress, documents, calendar, resources, help |
| Research guide          | `/guide`       | Overview, my scholars, progress reviews, submissions, meeting notes, milestones |
| Centre administrator    | `/centre`      | Overview, scholars & guides, verification queue, calendar & notices, fees, reports |
| Department coordinator  | `/coordinator` | Dashboard                                                             |
| Authorised approver     | `/approver`    | Dashboard                                                             |
| IT administrator        | `/it-admin`    | Dashboard                                                             |

## Project structure

```
src/
├── App.jsx              # Route definitions
├── main.jsx             # Entry point
├── index.css            # Tailwind layers
├── components/
│   ├── PortalLayout.jsx # Sidebar + top bar shell shared by all roles
│   └── UI.jsx           # Shared UI building blocks
├── data/
│   └── navigation.js    # Role navigation config
└── pages/               # One file per screen
public/images/           # Logo and campus image
```

## Known limitations

- No real authentication or route protection; every route is open.
- No API or database; all content is static sample data.
- Forms (registration, uploads, reviews) do not submit anywhere.

## Roadmap

- Backend API and database
- Real authentication with role-based access control
- File upload and document verification workflow
- Notifications and email integration

## Branding

The RCSS name, logo and campus image in `public/images/` belong to Rajagiri College of Social Sciences. Make sure you have permission to publish them before making this repository public.

## License

No license has been chosen yet. Until one is added, all rights are reserved by the author.
