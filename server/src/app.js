import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { authRouter } from './routes/auth.routes.js';
import { userRouter } from './routes/user.routes.js';
import { termRouter } from './routes/term.routes.js';
import { subjectRouter } from './routes/subject.routes.js';
import { feedbackRouter } from './routes/feedback.routes.js';
import { dashboardRouter } from './routes/dashboard.routes.js';
import { errorHandler } from './middleware/error.middleware.js';

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: process.env.CLIENT_URL?.split(',') || ['http://localhost:5173'],
      credentials: true,
    })
  );
  app.use(helmet({
    contentSecurityPolicy: false, // Disable CSP to avoid issues with serving the React app for now
  }));
  app.use(morgan('dev'));
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 300,
      standardHeaders: true,
      legacyHeaders: false,
    })
  );

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'student-feedback-api' });
  });

  app.use('/api/auth', authRouter);
  app.use('/api/users', userRouter);
  app.use('/api/terms', termRouter);
  app.use('/api/subjects', subjectRouter);
  app.use('/api/feedbacks', feedbackRouter);
  app.use('/api/dashboard', dashboardRouter);

  // Serve static files from the React frontend build
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const distPath = path.join(__dirname, '../../dist');

  app.use(express.static(distPath));

  // Catch-all route to serve the React app's index.html
  app.get('*all', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      return next();
    }
    // Only serve index.html if it exists, otherwise pass to errorHandler
    res.sendFile(path.join(distPath, 'index.html'), (err) => {
      if (err) {
        next();
      }
    });
  });

  app.use(errorHandler);

  return app;
}