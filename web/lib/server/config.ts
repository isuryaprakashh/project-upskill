export interface ServerConfig {
  store: 'mongo' | 'memory';
  mongoUri: string;
  mongoDb: string;
  accessSecret: string;
  refreshSecret: string;
  corsOrigins: string[];
  adminEmails: string[];
  accessTtlSeconds: number;
  refreshTtlSeconds: number;
}

function need(name: string): string {
  const v = process.env[name];
  if (!v || v.startsWith('change-me')) {
    throw new Error(`Missing environment variable ${name}. See .env.example.`);
  }
  return v;
}

export function getServerConfig(): ServerConfig {
  const store = process.env.STORE === 'memory' ? 'memory' : 'mongo';
  return {
    store,
    mongoUri: store === 'mongo' ? need('MONGODB_URI') : '',
    mongoDb: process.env.MONGODB_DB ?? 'upskill',
    accessSecret: need('JWT_ACCESS_SECRET'),
    refreshSecret: need('JWT_REFRESH_SECRET'),
    corsOrigins: (process.env.CORS_ORIGINS ?? '*')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    adminEmails: (process.env.ADMIN_EMAILS ?? '')
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean),
    accessTtlSeconds: 15 * 60,
    refreshTtlSeconds: 30 * 24 * 60 * 60,
  };
}
