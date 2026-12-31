import express, { type Request, type Response } from 'express';
import path from 'path';
import { getDisplayMessage } from './controller.ts';
import { loadAppConfig } from './config.ts';

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const frontendDistDir = process.env.FRONTEND_DIST_PATH
    ? path.resolve(process.env.FRONTEND_DIST_PATH)
    : path.resolve(import.meta.dirname, '../frontend/dist');

const appConfig = await loadAppConfig();

app.use(express.static(frontendDistDir));

app.get('/api/message', (_req: Request, res: Response) => {
    res.json({ message: getDisplayMessage() });
});

app.get('/api/config', (_req: Request, res: Response) => {
    res.json(appConfig);
});

app.get('/{*splat}', (_req: Request, res: Response) => {
    res.sendFile(path.join(frontendDistDir, 'index.html'));
});

app.listen(PORT, HOST, () => {
    console.log(`Server running at http://${HOST}:${PORT}/`);
});
