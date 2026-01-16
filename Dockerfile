# =============================================================================
# Resiliance FC - Multi-stage Docker Build
# =============================================================================

# -----------------------------------------------------------------------------
# Stage 1: Base image with native build dependencies
# -----------------------------------------------------------------------------
FROM node:20-slim AS base

# Install native build dependencies for better-sqlite3
RUN apt-get update && apt-get install -y \
    python3 \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# -----------------------------------------------------------------------------
# Stage 2: Dependencies
# -----------------------------------------------------------------------------
FROM base AS deps

# Copy package files for all workspaces
COPY package*.json ./
COPY backend/package*.json ./backend/
COPY frontend/package*.json ./frontend/
COPY shared/package*.json ./shared/

# Install all dependencies (including devDependencies for build)
RUN npm ci

# -----------------------------------------------------------------------------
# Stage 3: Builder
# -----------------------------------------------------------------------------
FROM deps AS builder

# Copy source code
COPY . .

# Build in order: shared -> backend -> frontend
# Note: Frontend uses vite build directly to avoid vitest/vite type conflicts
RUN npm run build -w shared && \
    npm run build -w backend && \
    cd frontend && npx vite build

# -----------------------------------------------------------------------------
# Stage 4: Production
# -----------------------------------------------------------------------------
FROM node:20-slim AS production

# Install runtime dependencies for better-sqlite3 + sqlite3 CLI for entrypoint
RUN apt-get update && apt-get install -y \
    python3 \
    make \
    g++ \
    sqlite3 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY backend/package*.json ./backend/
COPY shared/package*.json ./shared/

# Install production dependencies only
RUN npm ci --omit=dev -w backend -w shared && \
    npm cache clean --force

# Copy built artifacts from builder
COPY --from=builder /app/backend/dist ./backend/dist
COPY --from=builder /app/backend/src/db/migrations ./backend/src/db/migrations
COPY --from=builder /app/backend/src/seeders/data ./backend/src/seeders/data
COPY --from=builder /app/frontend/dist ./frontend/dist
COPY --from=builder /app/shared/dist ./shared/dist

# Copy static assets
COPY backend/public ./backend/public

# Copy entrypoint script
COPY docker-entrypoint.sh /docker-entrypoint.sh
RUN chmod +x /docker-entrypoint.sh

# Create directories for volumes
RUN mkdir -p /app/backend/data /app/backend/public/images/teams

# Set environment variables
ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=3000
ENV DATABASE_PATH=/app/backend/data/resiliance-fc.db

EXPOSE 3000

ENTRYPOINT ["/docker-entrypoint.sh"]
CMD ["node", "backend/dist/index.js"]
