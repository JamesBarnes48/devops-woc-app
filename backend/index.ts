import express, { type Request, type Response } from 'express';
import path from 'path';
import { getDisplayMessage } from './controller.ts';

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const frontendDistDir = process.env.FRONTEND_DIST_PATH
    ? path.resolve(process.env.FRONTEND_DIST_PATH)
    : path.resolve(import.meta.dirname, '../frontend/dist');

app.use(express.static(frontendDistDir));

app.get('/api/message', (_req: Request, res: Response) => {
    res.json({ message: getDisplayMessage() });
});

app.get('/api/config', (_req: Request, res: Response) => {
    res.json({
        environment: process.env.APP_ENV || 'development',
        banner: process.env.APP_BANNER || 'Running in local development',
        showDebugInfo: process.env.SHOW_DEBUG_INFO === 'true',
    });
});

app.get('/{*splat}', (_req: Request, res: Response) => {
    res.sendFile(path.join(frontendDistDir, 'index.html'));
});

app.listen(PORT, HOST, () => {
    console.log(`Server running at http://${HOST}:${PORT}/`);
});
