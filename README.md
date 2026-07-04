# Full-Stack MERN Employee Management Portal

A robust, enterprise-ready employee management system with secure user authentication, Role-Based Access Control (RBAC), daily attendance tracking, department management, system activity logging, search/filtering options, and a beautiful dashboard with charts.

Built with **MongoDB, Express.js, React (Vite + Tailwind CSS), and Node.js (MERN)**.

---

## Features

- **Authentication & Security**: JSON Web Token (JWT) session storage, bcrypt password hashing, and input verification.
- **Role-Based Access Control (RBAC)**:
  - `Admin`: Full read/write capability (Employees, Departments, Attendance, System logs, and Charts).
  - `Editor`: Restricted read/write (Can update employee details, mark attendance, and view directories. Cannot delete records).
  - `Viewer`: Read-only (Can view employee listings and monthly reports. Cannot add, edit, or delete any data).
- **Employee Directory**: Profile photos uploaded locally via **Multer**, automatic unique `employeeId` generation (`EMP1001`, `EMP1002`, ...), salary structures, search queries, and status filtering.
- **Attendance Module**: Logs daily statuses (`Present`, `Absent`, `Half Day`, `Leave`) along with check-in/out times, and compiles structured monthly attendance tables.
- **Department Panel**: Admin panel to add, edit, or delete operational units (HR, IT, Finance, Marketing, Sales).
- **Activity Log Feed**: Chronological list of user events (logins, registrations, database updates).
- **Interactive Dashboard**: Features cards for key metrics, a Bar Chart for attendance trends, a Pie Chart for department distributions, and recent operation feeds.

---

## Folder Structure

```text
emp_management_sys/
├── client/                     # React Frontend (Vite)
│   ├── src/
│   │   ├── components/         # Sidebar, Navbar, ProtectedRoute
│   │   ├── context/            # AuthContext.jsx
│   │   ├── layouts/            # DashboardLayout.jsx
│   │   ├── pages/              # Login, Dashboard, Employee directory, Attendance, Departments, Logs
│   │   ├── services/           # api.js (Axios wrapper with interceptors)
│   │   ├── App.jsx             # Main Router configuration
│   │   └── main.jsx
│   ├── tailwind.config.js      # Tailwind configuration
│   └── package.json
└── server/                     # Node.js + Express Backend
    ├── config/                 # db.js (Mongoose connection)
    ├── controllers/            # Controllers for business logic
    ├── middleware/             # protect & authorize RBAC filters
    ├── models/                 # Mongoose Schemas
    ├── routes/                 # Express API routers
    ├── uploads/                # Directory for uploaded profile photos
    ├── seed.js                 # Database seeder script
    ├── .env                    # Environment credentials
    └── server.js               # Express application entrypoint
```

---

## Setup & Installation

### Prerequisites
- [Node.js](https://nodejs.org/) installed
- [MongoDB](https://www.mongodb.com/) running locally (e.g. `mongodb://localhost:27017`)

---

### Step 1: Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables in `.env` (already initialized for local testing):
   ```text
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/employee_portal
   JWT_SECRET=supersecretjwtkey12345!
   ```
4. Seed the database with default departments, users, and dummy attendance records:
   ```bash
   npm run seed
   ```
5. Start the backend development server:
   ```bash
   npm run dev
   ```
   The backend will run on `http://localhost:5000`.

---

### Step 2: Frontend Setup
1. Open a new terminal window and navigate to the frontend directory:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
   Open **`http://localhost:5173`** in your browser.

---

## Default Login Credentials
Use these pre-configured user credentials (created by the seed script) to explore different access privileges:

| Username | Password | Role | Access Level |
| :--- | :--- | :--- | :--- |
| **admin** | `admin123` | **Admin** | Full system permissions (CRUD, activity feeds, division setups). |
| **editor** | `editor123` | **Editor** | Can mark attendance and edit employee files. |
| **viewer** | `viewer123` | **Viewer** | Read-only directory viewer (no insert/edit/delete buttons). |

---

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login session creation
- `GET /api/auth/profile` - Get logged-in user context

### Employees
- `GET /api/employees` - Search & filter employees (Paginated)
- `GET /api/employees/:id` - Fetch single profile details
- `POST /api/employees` - Register a new employee (Admin only, handles profile image multipart files)
- `PUT /api/employees/:id` - Edit employee details (Admin/Editor, handles profile image)
- `DELETE /api/employees/:id` - Delete employee profile & attendance logs (Admin only)

### Attendance
- `POST /api/attendance` - Record/update daily check-in logs (Admin/Editor only)
- `GET /api/attendance/date/:date` - View attendance records for a specific date (YYYY-MM-DD)
- `GET /api/attendance/report` - Get monthly summary reports by year and month

### Departments
- `GET /api/departments` - List all departments
- `POST /api/departments` - Create new department (Admin only)
- `PUT /api/departments/:id` - Edit department parameters (Admin only)
- `DELETE /api/departments/:id` - Delete department (Admin only, checks for active employee blockers)

### Audit Trails
- `GET /api/activities` - Fetch system activity logs (Admin only)

### Dashboard Metrics
- `GET /api/dashboard/stats` - Retrieve numerical statistics, weekly trends, and pie chart counts
