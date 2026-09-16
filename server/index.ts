import { createApp } from './app';
import { loadConfig } from './config';
import { Store } from './store';

const config = loadConfig();
const store = new Store(config.dataFile);
const app = createApp(config, store);

const server = app.listen(config.port, config.host, () => {
  console.log(`[server] Explore Nepal API listening on http://${config.host}:${config.port}`);
  if (config.dataFile) console.log(`[server] Data file: ${config.dataFile}`);
});

server.on('error', (error: NodeJS.ErrnoException) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`[server] Port ${config.port} is already in use. Set PORT to another value.`);
  } else {
    console.error('[server] Failed to start', error);
  }
  process.exit(1);
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
