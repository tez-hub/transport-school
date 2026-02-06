# EduControl Pro

**EduControl Pro** is a comprehensive, full-stack school management system designed to streamline administrative tasks, enhance communication between stakeholders, and provide a seamless digital experience for students, teachers, parents, and staff.

This repository contains the source code for the entire application, featuring a modern **React** frontend and a robust **Node.js/Express** backend.

---

## 🏗 Architecture Overview

The project is structured as a monorepo containing both the client and server applications:

-   **Frontend (Root)**: A separate Single Page Application (SPA) built with Vite, React, and TypeScript. It handles the user interface, routing, and state management.
-   **Backend (`/api`)**: A RESTful API server built with Node.js, Express, and MongoDB. It manages data persistence, authentication, and business logic.

## ✨ Key Features

### Role-Based Access Control
The platform provides tailored dashboards and specific functionalities for different user roles:
-   **Admin**: Complete control over students, teachers, classes, fees, transport, and system settings.
-   **Teacher**: extensive tools for class management, attendance marking, result entry, and communication.
-   **Student**: Access to personal academic records, results, attendance history, and timetables.
-   **Parent**: Monitoring of child's progress, attendance, fee payment history, and bus location tracking.
-   **Bus Driver**: Bus manifest views and real-time status updates for student pickup/drop-off.
-   **Clerk**: Management of fees, procurement, and financial records.

### Core Modules
-   **Academic Management**: Student enrollment, class assignment, timetable creation, and examination results.
-   **Attendance System**: Daily attendance tracking for both students and staff.
-   **Financials**: Fee collection, receipt generation, salary management, and financial reporting.
-   **Transport**: Bus route management, driver assignment, and real-time location tracking.
-   **Communication**: Announcements, events, and messaging system.
-   **Public Website**: Integrated public-facing pages for school information (About, Academics, Contact, etc.).

## 🛠 Tech Stack

### Frontend
-   **Framework**: [React](https://react.dev/) (v19)
-   **Build Tool**: [Vite](https://vitejs.dev/)
-   **Language**: [TypeScript](https://www.typescriptlang.org/)
-   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
-   **Routing**: [React Router](https://reactrouter.com/)
-   **Icons**: [Lucide React](https://lucide.dev/)
-   **Charts**: [Recharts](https://recharts.org/)
-   **PDF Generation**: [jsPDF](https://github.com/parallax/jsPDF)

### Backend
-   **Runtime**: [Node.js](https://nodejs.org/)
-   **Framework**: [Express.js](https://expressjs.com/)
-   **Database**: [MongoDB](https://www.mongodb.com/) with [Mongoose](https://mongoosejs.com/)
-   **Real-time**: [Socket.IO](https://socket.io/)
-   **Authentication**: JSON Web Tokens (JWT) & bcrypt

## 🚀 Getting Started

### Prerequisites
-   [Node.js](https://nodejs.org/) (v18 or higher recommended)
-   [MongoDB](https://www.mongodb.com/try/download/community) (Local or Atlas)
-   [Git](https://git-scm.com/)

### 1. Backend Setup
The backend is located in the `api` directory.

1.  Navigate to the api folder:
    ```bash
    cd api
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Configure Environment Variables:
    -   Create a `.env` file in the `api` directory.
    -   Add the following variables (adjust as needed):
        ```env
        MONGO_URI=mongodb://localhost:27017/school_db
        JWT_SECRET=your_super_secret_key
        PORT=5000
        ```
4.  Start the server:
    ```bash
    npm start
    ```
    The server will run on `http://localhost:5000`.

### 2. Frontend Setup
The frontend is located in the root directory.

1.  Open a new terminal and navigate to the project root:
    ```bash
    # If you are in /api, go back up
    cd ..
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the development server:
    ```bash
    npm run dev
    ```
4.  Open your browser and visit the URL shown in the terminal (usually `http://localhost:5173`).

## 📂 Project Structure

```
educontrol-pro/
├── api/                # Backend Node.js/Express application
│   ├── config/         # DB configuration
│   ├── controllers/    # Request handlers
│   ├── models/         # Mongoose schemas
│   ├── routes/         # API route definitions
│   └── server.js       # Entry point
├── src/                # Frontend React application
│   ├── components/     # Reusable UI components
│   ├── pages/          # Page components (routed)
│   ├── services/       # API integration services
│   ├── types.ts        # TypeScript definitions
│   └── App.tsx         # Main app component & routing
├── public/             # Static assets
└── package.json        # Frontend dependencies
```

## 📄 License
This project is private and proprietary.
