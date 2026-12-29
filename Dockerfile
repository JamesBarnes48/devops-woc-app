# ==============================================================================
# Build stage - keeps the bloat required to build the app (/dist) out of production
# ==============================================================================
FROM node:24-alpine AS builder

WORKDIR /app

# Copy package manifests
COPY package.json package-lock.json ./
COPY backend/package.json ./backend/
COPY frontend/package.json ./frontend/

# Install all dependencies (including devDependencies like Vite and TypeScript)
RUN npm ci

# Copy the source code for both workspaces
COPY backend ./backend
COPY frontend ./frontend

# Compile the React + TypeScript frontend into static files at /app/frontend/dist
RUN npm run build

# ==============================================================================
# Production runtime image - uses the output from the build stage without the dependencies
# ==============================================================================
# Start from a clean Alpine Node image
FROM node:24-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
# Bind to 0.0.0.0 so the server is reachable from outside the container
ENV HOST=0.0.0.0

# Copy package manifests
COPY package.json package-lock.json ./
COPY backend/package.json ./backend/
COPY frontend/package.json ./frontend/

# Install dependencies excluding those only required for dev
RUN npm ci --omit=dev --workspace=backend --include-workspace-root=false

# Copy the backend source and ONLY the compiled frontend static files from the builder stage
COPY backend ./backend
COPY --from=builder /app/frontend/dist ./frontend/dist

# Express server listens on port 3000
EXPOSE 3000

# Start the Express backend, which serves both api routes and the static React app
CMD ["node", "backend/index.ts"]