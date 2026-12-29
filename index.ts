import express, { type Request, type Response } from 'express';
import path from 'path';
import { getDisplayMessage } from './controller.js';

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = 'localhost';

app.get('/', (_req: Request, res: Response) => {
    res.sendFile(path.join(import.meta.dirname, 'index.html'));
});

app.get('/api/message', (_req: Request, res: Response) => {
    res.json({ message: getDisplayMessage() });
});

app.listen(PORT, HOST, () => {
    console.log(`Server running at http://${HOST}:${PORT}/`);
});
