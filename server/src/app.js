import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import mongoSanitize from 'express-mongo-sanitize';
import rateLimit from 'express-rate-limit';
import path from 'path';

import healthRoutes from './routes/healthRoutes.js';
import authRoutes from './routes/authRoutes.js';
import universityRoutes from './routes/universityRoutes.js';
import guidelineRoutes from './routes/guidelineRoutes.js';
import adminCatalogRoutes from './routes/adminCatalogRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import applicationRoutes from './routes/applicationRoutes.js';
import universityPortalRoutes from './routes/universityPortalRoutes.js';
import agentPortalRoutes from './routes/agentPortalRoutes.js';
import messageRoutes from './routes/messageRoutes.js';
import serviceRoutes from './routes/serviceRoutes.js';

import { errorHandler } from './middlewares/errorHandler.js';
import { env } from './config/env.js';

export const app = express();

// 1. Security Headers via Helmet
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

// 2. NoSQL Injection Prevention
app.use(mongoSanitize());

// 3. CORS Configuration (restrict to CLIENT_URL in production when provided)
const allowedOrigins = env.CLIENT_URL
  ? env.CLIENT_URL.split(',').map((o) => o.trim()).filter(Boolean)
  : null;

app.use(
  cors({
    origin: allowedOrigins ? (origin, cb) => cb(null, !origin || allowedOrigins.includes(origin)) : true,
    credentials: true,
  })
);

// 4. Body Parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 5. Rate Limiter for Authentication Endpoints (100 requests per 15 minutes)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { status: 'error', message: 'Too many authentication attempts. Please try again later.' },
});

// Serve Uploaded Files Statically
app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')));

// Route Registration
app.use('/', healthRoutes);
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/universities', universityRoutes);
app.use('/api/guidelines', guidelineRoutes);
app.use('/api/admin', adminCatalogRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/university-portal', universityPortalRoutes);
app.use('/api/agents', agentPortalRoutes);
app.use('/api/threads', messageRoutes);
app.use('/api/services', serviceRoutes);

// 404 Route Catch-all
app.use((req, res, next) => {
  res.status(404).json({
    status: 'error',
    message: `Cannot find ${req.originalUrl} on this server`,
  });
});

// Centralized Global Error Handler
app.use(errorHandler);
