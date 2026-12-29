## Structure

- `backend/` — Express server serving the built React frontend and `/api/message`
- `frontend/` — React + TypeScript app built with Vite

## Steps for Running

1. Run `npm install` to install all workspace dependencies
2. Run `npm run build` to build the React frontend into `frontend/dist`
3. Run `npm start` to start the Express server
4. Open `http://localhost:3000` in your browser

### Local Development (with hot reload)

- Backend: `npm run dev:backend`
- Frontend: `npm run dev:frontend` (proxies `/api` requests to `http://localhost:3000`)

### Docker Compose

1. Run `docker compose up --build`
2. Open `http://localhost:3000` in your browser
