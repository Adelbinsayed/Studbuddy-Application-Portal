import { app } from './app.js';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { logger } from './utils/logger.js';
import { seedAdmin } from './seeds/seedAdmin.js';
import { seedCatalog } from './seeds/seedCatalog.js';

/**
 * Bootstraps the StudyBuddy Express server and connects to database
 */
async function startServer() {
  await connectDB();
  await seedAdmin();
  await seedCatalog();

  app.listen(env.PORT, () => {
    logger.info(`🚀 StudyBuddy API Server running in ${env.NODE_ENV} mode on port ${env.PORT}`);
    logger.info(`🔗 Health check available at http://localhost:${env.PORT}/health`);
  });
}

startServer();
