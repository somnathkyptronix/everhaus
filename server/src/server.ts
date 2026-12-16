import { connectDatabase } from './config/db.js';
import { env } from './config/env.js';
import { createApp } from './app.js';
import { seedDatabaseIfEmpty } from './seed/seedDatabase.js';

async function start() {
  try {
    await connectDatabase();
    await seedDatabaseIfEmpty();
    const app = createApp();
    app.listen(env.port, () => {
      console.log(`[Passivhaus Micro Homes API] Running on http://localhost:${env.port}`);
    });
  } catch (err) {
    console.error('[Passivhaus Micro Homes API] Failed to start:', err);
    process.exit(1);
  }
}

start();
