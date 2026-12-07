const { env } = require('./env');

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, curl, Postman, serverless tasks)
    if (!origin) {
      return callback(null, true);
    }

    const configuredOrigins = (env.CLIENT_URL || '')
      .split(',')
      .map((u) => u.trim().replace(/\/$/, ''))
      .filter((u) => u && u !== '*');

    // Check explicit configured production / preview origins
    if (configuredOrigins.includes(origin)) {
      return callback(null, true);
    }

    // Allow local development only when not in production
    if (
      env.NODE_ENV !== 'production' &&
      (/^https?:\/\/localhost(:\d+)?$/.test(origin) || /^https?:\/\/127\.0\.0\.1(:\d+)?$/.test(origin))
    ) {
      return callback(null, true);
    }

    // Allow strictly DevNest Academy Vercel preview & production deployments
    if (/^https:\/\/dev-?nest[-a-z0-9]*\.vercel\.app$/.test(origin)) {
      return callback(null, true);
    }

    return callback(new Error(`Origin ${origin} not allowed by CORS`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
};

module.exports = { corsOptions };
