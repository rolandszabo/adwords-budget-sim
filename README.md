# Google Ads Budget Simulator

A full-stack web application that simulates Google Ads campaign cost generation based on user-defined budget history. Track how costs accumulate over time given various budget adjustments throughout a period.

## Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React 19, Vite, React Bootstrap     |
| Backend    | PHP 8.3 (FPM)                       |
| Database   | MySQL 8.0                           |
| Web Server | Nginx (reverse proxy)               |
| DevOps     | Docker, Docker Compose              |

## Prerequisites

- [Docker](https://www.docker.com/get-started) & Docker Compose

That's it. Everything else runs inside containers.

## Getting Started

```bash
docker-compose up -d
```

Once all four services are healthy, open **http://localhost** in your browser.

### Services

| Service | Internal Port | Description                          |
|---------|---------------|--------------------------------------|
| nginx   | 80            | Reverse proxy (routes `/api` to PHP, `/` to Vite) |
| php     | 9000          | PHP-FPM backend API                  |
| mysql   | 3306          | Database (auto-initialized on first run) |
| vite    | 5173          | React dev server with HMR            |

> **Note:** The MySQL schema (`backend/database/schema.sql`) is automatically loaded on the first run — no manual migrations needed.

## Usage

Navigate to the **Budget History** page where you can:

1. **Upload CSV** — Drag & drop a CSV file with budget history data
2. **Manual Input** — Add budget changes one by one
3. **Manage** — View and delete saved budget histories
4. **Simulate** — Run the cost simulation and view generated costs and daily reports

### CSV Format

CSV files should follow this format (`date,time,budget`):

```csv
date,time,budget
01.01.2019,10:00,7
01.01.2019,11:00,0
01.01.2019,12:00,1
03.01.2019,14:00,1
01.05.2019,10:00,2
```

Example files are provided in the `csv_examples/` directory.

### Simulation Rules

- Maximum **10 cost events** per day
- Daily costs cannot exceed **2x** the current budget
- Monthly costs cannot exceed the sum of maximum daily budgets for that month

## Project Structure

```
.
├── backend/
│   ├── database/schema.sql        # Auto-loaded DB schema
│   ├── config.php                 # Database connection config
│   ├── index.php                  # API entry point
│   └── src/
│       ├── Core/                  # Database & query builder
│       ├── Domain/                # Entities, value objects, repository interfaces
│       ├── Infrastructure/        # HTTP kernel, controllers, router, persistence
│       ├── Services/              # BudgetSimulator, CSV parsing, business logic
│       └── Models/                # BudgetChange, CostEvent, DailyReport
├── frontend/
│   ├── src/
│   │   ├── views/pages/           # Page components (Home, BudgetHistory)
│   │   ├── components/            # Shared UI components
│   │   ├── context/               # React context providers
│   │   └── layouts/               # Layout wrappers
│   └── package.json
├── containers/
│   ├── nginx/default.conf         # Nginx routing config
│   └── php/Dockerfile             # PHP-FPM image setup
├── csv_examples/                  # Sample CSV files for testing
└── docker-compose.yml
```

## Stopping the App

```bash
docker-compose down
```

To also remove the database volume (reset all data):

```bash
docker-compose down -v
```