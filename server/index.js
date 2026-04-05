import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { createApp } from "./src/app.js";
import { connectDatabase } from "./src/config/database.js";
import { ensureDefaultAdmin } from "./src/utils/bootstrap.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, ".env") });

const port = Number(process.env.PORT || 5000);

async function start() {
  await connectDatabase();
  await ensureDefaultAdmin();

  const app = createApp();
  app.listen(port, () => {
    console.log(`API server running on http://localhost:${port}`);
  });
}

start().catch((error) => {
  console.error("Failed to start server", error);
  process.exit(1);
});