#!/usr/bin/env bash
# ──────────────────────────────────────────────────────────
# deploy.sh — Build & deploy script (CI/CD helper)
# Demonstrates: Bash scripting, build automation, Docker
# ──────────────────────────────────────────────────────────
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"

RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; NC='\033[0m'
info()  { echo -e "${GREEN}[INFO]${NC}  $*"; }
warn()  { echo -e "${YELLOW}[WARN]${NC}  $*"; }
error() { echo -e "${RED}[ERROR]${NC} $*"; exit 1; }

# ── Build frontend ────────────────────────────────────────
build_frontend() {
    info "Building Angular frontend…"
    cd "$ROOT_DIR/frontend"
    npm ci --silent
    npx ng build --configuration production
    info "Frontend build complete → dist/"
}

# ── Build backend ─────────────────────────────────────────
build_backend() {
    info "Building Spring Boot backend…"
    cd "$ROOT_DIR/backend"
    if command -v mvn &>/dev/null; then
        mvn clean package -DskipTests -q
    elif [ -f mvnw ]; then
        ./mvnw clean package -DskipTests -q
    else
        error "Maven not found. Install Maven or use the wrapper."
    fi
    info "Backend build complete → target/*.jar"
}

# ── Docker build ──────────────────────────────────────────
docker_build() {
    info "Building Docker images…"
    cd "$ROOT_DIR"
    docker compose build
    info "Docker images built."
}

# ── Docker up ─────────────────────────────────────────────
docker_up() {
    info "Starting containers…"
    cd "$ROOT_DIR"
    docker compose up -d
    info "Stack is running. Frontend: http://localhost:4200  API: http://localhost:8080"
}

# ── Run Python analytics ─────────────────────────────────
run_analytics() {
    info "Running inventory analytics…"
    cd "$ROOT_DIR/python-scripts"
    python3 inventory_analytics.py "$@"
}

# ── Usage ─────────────────────────────────────────────────
usage() {
    echo "Usage: $0 <command>"
    echo ""
    echo "Commands:"
    echo "  frontend     Build Angular frontend"
    echo "  backend      Build Spring Boot backend (Maven)"
    echo "  docker       Build Docker images"
    echo "  up           Start all services (docker compose)"
    echo "  analytics    Run Python analytics report"
    echo "  all          Build everything"
    echo ""
}

# ── Main ──────────────────────────────────────────────────
case "${1:-}" in
    frontend)   build_frontend ;;
    backend)    build_backend ;;
    docker)     docker_build ;;
    up)         docker_up ;;
    analytics)  shift; run_analytics "$@" ;;
    all)        build_frontend; build_backend; docker_build ;;
    *)          usage ;;
esac
