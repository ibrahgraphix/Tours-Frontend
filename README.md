# TourConnect — Tour Booking and Management Platform

TourConnect is a web-based tour booking and management platform designed to connect travelers with tour companies. Customers can explore available tours, make reservations, and track their bookings, while tour administrators can manage tours, bookings, schedules, and payment records.

The platform provides separate customer and administration interfaces, with role-based navigation and integration with a backend API.

**Live Demo:** https://tourconnect-sepia.vercel.app/  
**Repository:** https://github.com/ibrahgraphix/Tours-Frontend

---

## 1. Overview

TourConnect addresses the operational needs of tour booking businesses by providing a centralized interface for customer reservations and administrative management.

The application is organized around two primary user experiences:

- **Customer Portal:** Account registration, email verification, tour discovery, booking submission, and booking management.
- **Administration Portal:** Tour creation, booking administration, calendar management, payment tracking, reporting, and user management.

The frontend communicates with a separately deployed backend through HTTP API requests.

## 2. Core Features

### Customer Features

- Customer registration and login.
- Email verification workflow.
- Browse featured and available tours.
- View tour descriptions, prices, dates, and images.
- Submit bookings with customer and participant information.
- View personal booking records.
- Cancel eligible bookings.
- Contact and informational pages.

### Administration Features

- Administrative dashboard with summary statistics.
- Monthly booking and payment charts.
- Create tours with descriptions, prices, dates, and images.
- View and manage existing tours.
- Retrieve and manage customer bookings.
- Update booking statuses.
- Calendar-based tour and schedule management.
- Payment status management and verification.
- Filter payment records by status and date.
- Export payment records to Excel.
- Super-admin interface for managing users, roles, and company assignments.

### Application Features

- Protected customer and administration routes.
- Role-aware navigation and access checks.
- Centralized Axios API configuration.
- Access-token refresh handling.
- Customer and administrator theme layouts.
- Responsive page styling through CSS Modules.

## 3. Technology Stack

| Category | Technologies |
|---|---|
| Frontend Framework | React 19 |
| Programming Language | JavaScript (ES Modules) |
| Build Tool | Vite 7 |
| Routing | React Router DOM 7 |
| HTTP Client | Axios |
| Charts | Chart.js, React Chart.js 2 |
| Calendar | React Big Calendar |
| Date Utilities | date-fns |
| Icons | React Icons |
| Spreadsheet Export | XLSX |
| File Utilities | File Saver |
| Styling | CSS Modules |
| Deployment | Vercel |
| Backend Integration | REST API |
| Image Storage Integration | Supabase Storage |

## 4. System Architecture

TourConnect follows a frontend-to-backend architecture. The React application handles presentation, navigation, user interactions, and API communication, while business operations and persistent data are handled by the external backend service.

### High-Level Architecture

```mermaid
flowchart TD
    A[Customer / Administrator] --> B[React Frontend]
    B --> C[React Router]
    C --> D[Customer Portal]
    C --> E[Administration Portal]
    D --> F[Axios API Client]
    E --> F
    F --> G[External Backend REST API]
    G --> H[Application Data Layer]
    G --> I[Authentication Services]
    G --> J[File and Image Storage]
```

### Frontend Architecture

The application separates its responsibilities into:

- **Pages:** Customer-facing and administrative screens.
- **Components:** Shared interface elements and route guards.
- **Layouts:** Separate customer and administrator layouts.
- **API Layer:** Centralized HTTP communication and authentication helpers.
- **Theme Provider:** Shared design tokens and CSS variables.
- **Assets:** Images and other static resources.

This separation makes the frontend easier to maintain and extend.

## 5. Authentication & Authorization

The application implements client-side authentication integration and role-based route protection.

### Authentication Workflow

- Users can register and log in through dedicated pages.
- Email verification is handled through a verification interface.
- Authentication responses are used to persist the access token and user information in browser local storage.
- The Axios client attaches the stored access token to subsequent requests.
- When an API request returns an HTTP 401 response, the client attempts to refresh the access token through the backend refresh endpoint.
- Failed refresh operations clear the stored authentication information.

### Authorization

The frontend includes route guards for different user roles:

| Guard | Responsibility |
|---|---|
| CustomerRoute | Requires an authenticated user |
| AdminRoute | Checks administrative access |
| Super-admin handling | Redirects super-admin users to the user-management interface |

**Note:** These frontend route guards control application navigation. Backend authorization must independently enforce permissions for protected operations.

## 6. Database Architecture

This repository contains the frontend implementation and does not include the backend database schema or migration files.

The frontend consumes backend-managed records through API endpoints, including:

- User and account information.
- Company information.
- Tour records.
- Customer bookings.
- Payment records.
- Booking and payment statuses.

The application uses identifiers such as `tour_id`, `company_id`, and booking IDs when communicating with the backend.

The actual database engine, table definitions, relationships, constraints, and transaction implementation belong to the separate backend project and are therefore not specified here.

## 7. REST API Architecture

The frontend uses a centralized Axios instance to communicate with the backend.

### API Configuration

The API client:

- Reads the backend URL from `VITE_API_URL`.
- Uses a local development backend when running locally without an environment override.
- Supports credential-based requests.
- Attaches stored authentication information to requests.
- Handles access-token refresh after unauthorized responses.

### Observed API Operations

The following endpoints are referenced by the frontend source code.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/login` | User login |
| POST | `/signup` | User registration |
| POST | `/verify-code` | Email verification |
| POST | `/refresh` | Refresh access token |
| GET | `/api/tours` | Retrieve available tours |
| POST | `/api/tours` | Create a tour |
| POST | `/api/bookings` | Submit a booking |
| GET | `/api/bookings/:email` | Retrieve customer bookings |
| PATCH | `/api/bookings/:id/cancel` | Cancel a booking |
| GET | `/api/admin/dashboard` | Retrieve dashboard statistics |
| GET | `/api/admin/bookings` | Retrieve administrative bookings |
| DELETE | `/api/admin/bookings/:id` | Delete a booking |
| PUT | `/api/admin/bookings/:id/...` | Update booking status |
| GET | `/api/payments` | Retrieve payment records |
| PUT | `/api/payments/:id` | Update payment information |
| DELETE | `/api/payments/:id` | Delete a payment record |
| PUT | `/api/payments/:id/verify` | Verify a payment |
| GET | `/api/admin/users` and related operations | User administration |

The exact user-management requests are implemented through a dedicated API module.

*The table documents frontend request references, not a complete backend API specification. Actual backend behavior and response contracts are maintained by the separate service.*

## 8. Project Structure

```text
Tours-Frontend/
│
├── public/
│   └── icon.png
│
├── src/
│   ├── api/
│   │   ├── adminUsers.api.js
│   │   ├── auth.js
│   │   └── setupaxios.js
│   │
│   ├── assets/
│   │
│   ├── components/
│   │   ├── AdminSidebar/
│   │   ├── CustomerFooter/
│   │   ├── CustomerNavbar/
│   │   ├── User/
│   │   ├── RouteGuards.jsx
│   │   └── ThemeProvider.jsx
│   │
│   ├── layouts/
│   │   ├── AdminLayout.jsx
│   │   └── CustomerLayout.jsx
│   │
│   ├── pages/
│   │   ├── UserEntry/
│   │   ├── admin/
│   │   │   ├── AddTour/
│   │   │   ├── AdminUsers/
│   │   │   ├── BookingList/
│   │   │   ├── CalendarView/
│   │   │   ├── Dashboard/
│   │   │   ├── MyTours/
│   │   │   └── PaymentStatus/
│   │   │
│   │   └── customer/
│   │       ├── BookingForm/
│   │       ├── ContactPage/
│   │       ├── HomePage/
│   │       ├── LandingPage/
│   │       ├── MyBookings/
│   │       ├── TourList/
│   │       └── Tours/
│   │
│   ├── constants/
│   ├── router.jsx
│   ├── App.jsx
│   ├── App.css
│   └── main.jsx
│
├── env.development
├── env.production
├── index.html
├── package.json
├── vite.config.js
├── eslint.config.js
└── vercel.json
```

## 9. Deployment Architecture

The frontend is configured for deployment on Vercel and communicates with a separately hosted backend service.

### Deployment Overview

| Component | Deployment |
|---|---|
| Frontend | Vercel |
| Backend API | Leapcell |
| Image Storage Integration | Supabase Storage |
| Build System | Vite |

### Production Configuration

The frontend uses environment variables to identify its backend API and client URL.

```env
VITE_API_URL
VITE_CLIENT_URL
```

The actual production configuration is maintained separately from the application source.

## 10. Local Development Setup

### Prerequisites

- Node.js
- npm
- Git
- Access to a running or deployed TourConnect backend API

### 1. Clone the Repository

```bash
git clone https://github.com/ibrahgraphix/Tours-Frontend.git
```

### 2. Navigate to the Project

```bash
cd Tours-Frontend
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root:

```env
VITE_API_URL=http://localhost:3000
VITE_CLIENT_URL=http://localhost:5173
```

Update the API URL if your backend runs on a different address.

### 5. Start the Development Server

```bash
npm run dev
```

Vite will provide a local development URL in the terminal.

### 6. Build for Production

```bash
npm run build
```

### 7. Preview the Production Build

```bash
npm run preview
```

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Generate the production build |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint checks |

## 11. Engineering Considerations

The project demonstrates several frontend engineering practices:

- **Separation of Concerns:** API communication, routing, layouts, and page-level functionality are organized into separate modules.
- **Centralized API Configuration:** A shared Axios instance avoids duplicating backend configuration across components.
- **Authentication Lifecycle Management:** The frontend handles stored access tokens and refresh requests.
- **Role-Based Navigation:** Route guards separate customer and administrative experiences.
- **Reusable Theming:** A ThemeProvider manages shared design variables through CSS custom properties.
- **State Management:** React hooks manage page-level data, loading states, filters, and user interactions.
- **Data Export:** Payment records can be transformed into spreadsheet files for administrative use.
- **Defensive API Handling:** Several pages account for different response shapes and API failures.

## 12. Future Improvements

Potential areas for further development include:

- Introduce automated frontend testing.
- Improve centralized error handling and API response validation.
- Add stronger form validation and reusable form components.
- Improve accessibility across customer and administration interfaces.
- Add pagination and advanced filtering for large booking and payment datasets.
- Strengthen frontend session handling and authentication-state management.
- Document the backend API through OpenAPI/Swagger.
- Add monitoring and structured application logging.
- Improve loading states and performance for data-heavy administration pages.

## 13. Author

**Ibrahim Suphian Shelukindo**

Full-Stack Developer

- GitHub: [@ibrahgraphix](https://github.com/ibrahgraphix)
- LinkedIn: [Ibrahim Shelukindo](https://www.linkedin.com/in/ibrahim-shelukindo-a8a496225/)
