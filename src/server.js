import http from 'node:http';
import { PORT } from './config.js';
import { handleRequest } from './router.js';
import { createFileIfMissing } from './storage.js';
import { HttpError, sendError } from './utils.js';

function logWhenFinished(req, res) {
  const startedAt = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - startedAt;
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${req.url} ${res.statusCode} ${duration}ms`);
  });
}

const server = http.createServer(async (req, res) => {
  logWhenFinished(req, res);
  try {
    await handleRequest(req, res);
  } catch (error) {
    if (error instanceof HttpError) {
      sendError(res, error);
      return;
    }
    console.error(error);
    sendError(res, { status: 500, message: 'Internal server error' });
  }
});

await createFileIfMissing();
server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
