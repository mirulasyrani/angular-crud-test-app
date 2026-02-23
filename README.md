# Inventory Management — Full-Stack CRUD Application

A complete inventory management system demonstrating proficiency in **Java**, **Python**, **Angular**, **SQL**, and **DevOps** tooling.

---

## Tech Stack

| Layer        | Technology                                       |
|------------- |--------------------------------------------------|
| Frontend     | Angular 21, Angular Material, TypeScript, SCSS   |
| Backend      | Java 21, Spring Boot 3.4, Spring Data JPA (Hibernate) |
| Database     | MySQL 8 (H2 for dev)                             |
| Build        | Maven (backend), npm (frontend)                  |
| Search       | Elasticsearch 8 (Python indexer)                 |
| Scripting    | Python 3 (analytics, ES indexer), Bash           |
| Containers   | Docker, Docker Compose                           |
| CI/CD        | GitHub Actions                                   |
| VCS          | Git                                              |

---

## Project Structure

```
├── frontend/           # Angular 21 SPA
│   ├── src/app/
│   │   ├── components/ # Dashboard, ProductList, ProductForm, ProductDetail, CategoryList
│   │   ├── services/   # ProductService, CategoryService (mock + HTTP)
│   │   └── models/     # TypeScript interfaces
│   ├── Dockerfile      # Multi-stage: build → nginx
│   └── nginx.conf      # SPA routing + API reverse proxy
│
├── backend/            # Spring Boot REST API
│   ├── src/main/java/com/inventory/
│   │   ├── entity/     # JPA entities (Product, Category)
│   │   ├── repository/ # Spring Data JPA repositories
│   │   ├── service/    # Business logic layer
│   │   ├── controller/ # REST controllers
│   │   ├── dto/        # Data Transfer Objects
│   │   ├── config/     # CORS configuration
│   │   └── exception/  # Global error handler
│   ├── Dockerfile      # Multi-stage: Maven build → JRE
│   └── pom.xml         # Maven dependencies
│
├── database/
│   └── schema.sql      # DDL, indexes, views, stored procedures
│
├── python-scripts/
│   ├── inventory_analytics.py    # Data analysis & reporting
│   ├── elasticsearch_indexer.py  # ES bulk indexing & search
│   └── requirements.txt
│
├── scripts/
│   └── deploy.sh       # Bash build/deploy automation
│
├── .github/workflows/
│   └── ci.yml          # GitHub Actions CI pipeline
│
└── docker-compose.yml  # Full stack: MySQL + API + UI + ES
```

---

## Quick Start

### Option 1 — Docker Compose (recommended)

```bash
docker compose up --build
```

| Service     | URL                          |
|-------------|------------------------------|
| Frontend    | http://localhost:4200         |
| API         | http://localhost:8080/api     |
| H2 Console  | http://localhost:8080/h2-console |
| Elasticsearch | http://localhost:9200       |

### Option 2 — Local Development

**Backend:**
```bash
cd backend
mvn spring-boot:run          # starts on :8080 with H2
```

**Frontend:**
```bash
cd frontend
npm install
npx ng serve                 # starts on :4200
```

**Python scripts:**
```bash
cd python-scripts
pip install -r requirements.txt
python inventory_analytics.py            # analytics report
python elasticsearch_indexer.py index    # index into ES
python elasticsearch_indexer.py search mouse
```

---

## Features

### Angular Frontend
- **Dashboard** — KPI cards (total products, categories, low-stock alerts, inventory value)
- **Product Management** — Full CRUD via Material table with sort, filter, pagination
- **Category Management** — Inline add/edit form with reactive forms validation
- **Responsive** — Material Design sidenav layout

### Spring Boot Backend
- RESTful API with proper HTTP status codes
- JPA/Hibernate entity relationships (OneToMany, ManyToOne)
- Bean Validation on DTOs
- Global exception handling with structured error responses
- CORS configuration
- Profiles: `default` (H2) / `mysql` (production)

### SQL
- Full DDL with constraints, indexes, and foreign keys
- Views (`v_inventory_summary`, `v_low_stock`)
- Stored procedure (`sp_restock_product`)
- Seed data

### Python Scripts
- **inventory_analytics.py** — REST API consumer, data analysis, tabulated reports
- **elasticsearch_indexer.py** — Bulk indexing, full-text search, range queries

### DevOps
- Multi-stage Dockerfiles (frontend: Node → Nginx, backend: Maven → JRE)
- Docker Compose orchestrating 4 services
- GitHub Actions CI (build + test all layers)
- Bash deployment script

---

## API Endpoints

| Method   | Endpoint                | Description            |
|----------|-------------------------|------------------------|
| `GET`    | `/api/products`         | List products (search, filter) |
| `GET`    | `/api/products/{id}`    | Get product by ID      |
| `POST`   | `/api/products`         | Create product         |
| `PUT`    | `/api/products/{id}`    | Update product         |
| `DELETE` | `/api/products/{id}`    | Delete product         |
| `GET`    | `/api/products/low-stock` | Low-stock report     |
| `GET`    | `/api/categories`       | List categories        |
| `GET`    | `/api/categories/{id}`  | Get category by ID     |
| `POST`   | `/api/categories`       | Create category        |
| `PUT`    | `/api/categories/{id}`  | Update category        |
| `DELETE` | `/api/categories/{id}`  | Delete category        |

---

## Skills Demonstrated

- **Java + Spring + Hibernate** — Backend REST API with JPA
- **Python** — Analytics scripting, Elasticsearch integration
- **Angular + TypeScript** — Modern SPA with Material Design
- **SQL** — Schema design, views, stored procedures
- **HTML5 / CSS3 / SCSS** — Responsive layouts, Material theming
- **Maven** — Build automation
- **Git** — Version control
- **Docker** — Containerisation & orchestration
- **CI/CD** — GitHub Actions pipeline
- **Elasticsearch** — Indexing & full-text search
- **Bash** — Deployment scripting
