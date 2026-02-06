# School Management System Backend

A Node.js/Express backend for managing school operations, including students, parents, teachers, clerks, bus drivers, and administrators. This system supports real-time updates, role-based access, and a wide range of school management features.

---

## Table of Contents
- [Project Overview](#project-overview)
- [Features by Role](#features-by-role)
- [Tech Stack](#tech-stack)
- [Installation & Setup](#installation--setup)
- [Environment Variables](#environment-variables)
- [Running the Server](#running-the-server)
- [API Structure & Example Endpoints](#api-structure--example-endpoints)
- [Contribution](#contribution)
- [License](#license)

---

## Project Overview

This backend provides a comprehensive API for managing school data and workflows, including:
- Student enrollment, progression, and attendance
- Teacher and parent management
- Fee and salary management
- Bus and drop-off logistics
- Announcements, events, and messaging
- Real-time updates (e.g., bus locations) via Socket.IO

---

## Features by Role

### 1. **Admin**
- Admit students (add parent, add student, register fee payment)
- CRUD operations for students, teachers, and parents
- View fee payments
- Promote students to the next class
- View and send messages to teachers, parents, etc.

### 2. **Parent**
- View student results, fee payment history, and attendance
- Send messages to teachers/admin
- Approve student pickup

### 3. **Clerk**
- View fee payment history, students, and teachers
- Update fees and handle procurement

### 4. **Bus Driver**
- View assigned students
- Approve that students have been picked up
- Real-time location updates for parents/admin

---

## Tech Stack
- **Node.js** (Express.js)
- **MongoDB** (Mongoose ODM)
- **Socket.IO** (real-time communication)
- **JWT** (authentication)
- **Multer** (file uploads)
- **Other:** bcrypt, dotenv, axios, moment, etc.

---

## Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone <your-repo-url>
   cd school
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   - Create a `.env` file in the root directory.
   - Add the following:
     ```env
     MONGO_URI=<your-mongodb-connection-string>
     JWT_SECRET=<your-jwt-secret>
     PORT=5000 # or any port you prefer
     ```

---

## Running the Server

- **Development:**
  ```bash
  npm start
  ```
  (Uses `nodemon` for auto-reloading)

- **Production:**
  ```bash
  node server.js
  ```

The server will run on `http://localhost:<PORT>` (default: 5000).

---

## API Structure & Example Endpoints

All endpoints are prefixed with `/api/`.

### **Authentication**
- `POST /api/auth/register` — Register a new user
- `POST /api/auth/login` — Login and receive JWT
- `PUT /api/auth/change-password/:userId` — Change password

### **Students**
- `GET /api/students` — List all students
- `POST /api/students` — Add a new student
- `GET /api/students/:id` — Get student by ID
- `PUT /api/students/:id` — Update student
- `DELETE /api/students/:id` — Delete student

- There are more endpoints for students

### **Teachers**
- `GET /api/teachers` — List all teachers
- `GET /api/teachers/:teacherId` — Get teacher by ID
- `POST /api/teachers/attendance/teacher/:id` — Mark teacher attendance

- There are more endpoints for teachers

### **Attendance**
- `POST /api/attendance/attendance` — Mark student attendance
- `GET /api/attendance/attendance/:studentId` — Get student attendance

### **Fees**
- `POST /api/fees/fees/pay-fees` — Pay fees
- `GET /api/fees/fees/status` — Get fee status
- `GET /api/fees/balance/:studentId/:classLevel/:term/:academicYear` — Get fee balance

- There are more endpoints for fees

### **Bus & Drop-Off**
- `POST /api/bus/create-bus` — Create a bus
- `POST /api/bus/assign-bus` — Assign bus to student
- `GET /api/bus/buses` — List all buses

### **Announcements & Events**
- `POST /api/announcement/create` — Create announcement (admin)
- `GET /api/announcement/` — Get announcements for user
- `POST /api/event/create` — Create event
- `GET /api/event/` — Get events for user

### **Financial Reports & Salaries**
- `POST /api/financial-report/create` — Create financial report
- `GET /api/financial-report/` — List all reports
- `POST /api/salaries/salary/add` — Add salary
- `GET /api/salaries` — List all salaries

### **Receipts**
- `POST /api/receipts` — Create receipt
- `GET /api/receipts/receipts/:receiptNumber` — Get receipt by number

> **Note:** Many endpoints require authentication and role-based access. Pass the JWT token in the `Authorization` header as `Bearer <token>`.

---

## Contribution

Contributions are welcome! Please fork the repository, create a feature branch, and submit a pull request. For major changes, open an issue first to discuss what you would like to change.

---

## License

This project is licensed under the ISC License.