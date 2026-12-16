import { createApp } from './app.js';

// Serverless entrypoint for Vercel Services (`framework: "express"`)
// Database connection & initial seeding are handled lazily per cold start inside `createApp()`.
const app = createApp();

export default app;
