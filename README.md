# Operational Cost Tracker

Full-stack web application for tracking operational expenses, revenues, and resource consumption across multiple seasons. Fully containerized with **Docker Compose** (React + Nginx frontend, Node.js/Express REST API, and MySQL 8.0 database).

![Application Screenshot](./screenshot.png)

## Features

- **Real-Time KPI Dashboard:** Automatically calculates Total Income, Total Expenses, Net Balance, and Total Resource Usage based on currently filtered records.
- **Live Cost Calculation:** Dynamically computes total operation value (`Quantity × Unit Price`) while typing in the entry form before submitting to the database.
- **Instant Filtering & Search:** Client-side filtering by season, operation type (`Income` / `Expense`), category, and title search without page reloads.
- **Full CRUD Operations:** REST API endpoints supporting retrieving categories, listing operations with SQL `JOIN`, adding new records with validation, and deleting entries.
- **Relational Data Model:** Normalized MySQL database schema with foreign key constraints (`categories` → `operations`) and parameterized SQL queries preventing SQL Injection.
- **One-Command Containerized Deployment:** Multi-stage Docker builds for both frontend and backend orchestrated alongside MySQL with healthchecks and persistent volumes.

## Tech Stack

- **Frontend:** React (Vite), JavaScript (ES6+), CSS3 (Grid / Flexbox), Nginx
- **Backend:** Node.js, Express.js, `mysql2` (connection pooling), `dotenv`, `cors`
- **Database & Infrastructure:** MySQL 8.0, Docker, Docker Compose, Git

## Project Structure

```text
operational-cost-tracker/
├── backend/
│   ├── Dockerfile          # Production Node.js container image
│   ├── schema.sql          # Database schema & initial seed data
│   ├── server.js           # Express REST API & MySQL connection pool
│   ├── .env.example        # Environment variables template
│   └── package.json
├── frontend/
│   ├── Dockerfile          # Multi-stage build (Vite builder -> Nginx)
│   ├── src/
│   │   ├── App.jsx         # Main React component (state, filters, KPIs, API calls)
│   │   └── App.css         # Responsive UI styling
│   └── package.json
├── docker-compose.yml      # Full-stack multi-container orchestration
├── screenshot.png          # Application preview
└── README.md
```

## Database Schema

- **`categories`**: Stores operational categories (`id`, `name`).
- **`operations`**: Stores financial and resource entries (`id`, `season`, `type`, `title`, `category_id`, `quantity`, `unit`, `unit_price`, `total_amount`, `operation_date`, `created_at`) linked to `categories` via a `FOREIGN KEY`.

## Getting Started

### Prerequisites

- **Docker Desktop** (for one-command full-stack setup)
- *(Optional)* **Node.js** (v18+) if running backend and frontend locally without Docker

### Quick Start (Full Stack with Docker)

Build and start all three services (MySQL database, Node.js API, and React/Nginx frontend) with a single command:

```bash
docker compose up -d --build
```

Once the containers are running:
- **Frontend UI:** `http://localhost:5173`
- **Backend API:** `http://localhost:3000/api/operations`

To stop and remove the running containers:

```bash
docker compose down
```

### Local Development (Without Docker for App Services)

If you prefer running the Node.js servers directly on your host machine:

1. Start only the database container:
   ```bash
   docker compose up -d db
   ```
2. Run the backend API:
   ```bash
   cd backend
   npm install
   cp .env.example .env
   npm start
   ```
3. Run the frontend dev server in a second terminal:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/categories` | Fetch all available cost/revenue categories |
| `GET` | `/api/operations` | Fetch all operations joined with category names |
| `POST` | `/api/operations` | Validate and insert a new operation record |
| `DELETE` | `/api/operations/:id` | Delete an operation record by ID |