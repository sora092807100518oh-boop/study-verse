import { createApp } from "./_core/app";

// Vercel builds this entry into api/index.js so all local server modules are
// bundled and Node.js never has to resolve extensionless ESM imports at runtime.
const app = createApp();

export default function handler(req: any, res: any) {
  return app(req, res);
}
