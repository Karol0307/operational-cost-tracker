# Operational Cost Tracker

Full-stack web application for tracking operational expenses, revenues, and resource consumption across multiple seasons. Built with **React**, **Node.js (Express)**, and **MySQL** running in **Docker**.

![Application Screenshot](./screenshot.png)

## Features

- **Real-Time KPI Dashboard:** Automatically calculates Total Income, Total Expenses, Net Balance, and Total Resource Usage based on currently filtered records.
- **Live Cost Calculation:** Dynamically computes total operation value (`Quantity × Unit Price`) while typing in the entry form before submitting to the database.
- **Instant Filtering & Search:** Client-side filtering by season, operation type (`Income` / `Expense`), category, and title search without page reloads.
- **Full CRUD Operations:** REST API endpoints supporting retrieving categories, listing operations with SQL `JOIN`, adding new records with validation, and deleting entries.
- **Relational Data Model:** Normalized MySQL database schema with foreign key constraints (`categories` → `operations`) and parameterized SQL queries preventing SQL Injection.

## Tech Stack

- **Frontend:** React (Vite), JavaScript (ES6+), CSS3 (Grid / Flexbox)
- **Backend:** Node.js, Express.js, `mysql2` (connection pooling), `dotenv`, `cors`
- **Database & Infrastructure:** MySQL 8.0, Docker / Docker Compose, Git

## Project Structure

```text
operational-cost-tracker/
├── backend/
│   ├── schema.sql          # Database schema & initial seed data
│   ├── server.js           # Express REST API & MySQL connection pool
│   ├── .env.example        # Environment variables template
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.jsx         # Main React component (state, filters, KPIs, API calls)
│   │   └── App.css         # Responsive UI styling
│   └── package.json
├── docker-compose.yml      # Containerized MySQL setup
├── screenshot.png          # Application preview
└── README.md
```

## Database Schema

- **`categories`**: Stores operational categories (`id`, `name`).
- **`operations`**: Stores financial and resource entries (`id`, `season`, `type`, `title`, `category_id`, `quantity`, `unit`, `unit_price`, `total_amount`, `operation_date`, `created_at`) linked to `categories` via a `FOREIGN KEY`.

## Getting Started

### Prerequisites

- **Node.js** (v18+)
- **Docker Desktop**

### 1. Start the MySQL Database (Docker)

```bash
docker compose up -d
```

MySQL will automatically initialize `cost_tracker_db` using `schema.sql` on port `3306`.

### 2. Configure & Run the Backend API

```bash
cd backend
npm install
cp .env.example .env
npm start
```

The API server runs on `http://localhost:3000`.

### 3. Run the Frontend Application

Open a second terminal window:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/categories` | Fetch all available cost/revenue categories |
| `GET` | `/api/operations` | Fetch all operations joined with category names |
| `POST` | `/api/operations` | Validate and insert a new operation record |
| `DELETE` | `/api/operations/:id` | Delete an operation record by ID |