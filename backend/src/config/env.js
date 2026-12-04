const path = require('node:path');

require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const config = {
  port: Number(process.env.PORT || 4000),
  corsOrigins: (process.env.CORS_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  appTimezone: process.env.APP_TIMEZONE || 'America/Lima',
  attendanceLateAfter: process.env.ATTENDANCE_LATE_AFTER || '09:00',
  biometricServiceUrl: (process.env.BIOMETRIC_SERVICE_URL || '').replace(/\/+$/, ''),
  biometricServiceToken: process.env.BIOMETRIC_SERVICE_TOKEN || '',
  biometricReferenceSecret: process.env.BIOMETRIC_REFERENCE_SECRET || '',
  database: {
    host: process.env.DB_HOST || '',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || '',
    password: process.env.DB_PASSWORD || '',
    name: process.env.DB_NAME || '',
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
  },
};

function validateServerConfig() {
  const missing = ['DB_HOST', 'DB_USER', 'DB_NAME'].filter((key) => !process.env[key]);
  if (missing.length) {
    throw new Error(`Faltan variables de entorno requeridas: ${missing.join(', ')}`);
  }

  if (!Number.isInteger(config.port) || config.port < 1 || config.port > 65535) {
    throw new Error('PORT debe ser un numero entre 1 y 65535.');
  }

  if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(config.attendanceLateAfter)) {
    throw new Error('ATTENDANCE_LATE_AFTER debe tener formato HH:mm.');
  }

  const biometricSettings = [
    config.biometricServiceUrl,
    config.biometricServiceToken,
    config.biometricReferenceSecret,
  ];
  if (biometricSettings.some(Boolean) && !biometricIsConfigured()) {
    throw new Error(
      'Configure BIOMETRIC_SERVICE_URL, BIOMETRIC_SERVICE_TOKEN (minimo 32 caracteres) y BIOMETRIC_REFERENCE_SECRET (minimo 32 caracteres) juntos.'
    );
  }
  if (config.biometricServiceUrl) {
    let serviceUrl;
    try {
      serviceUrl = new URL(config.biometricServiceUrl);
    } catch {
      throw new Error('BIOMETRIC_SERVICE_URL debe ser una URL valida.');
    }

    const hostsLocales = ['localhost', '127.0.0.1', '[::1]'];
    if (
      !['http:', 'https:'].includes(serviceUrl.protocol) ||
      serviceUrl.username ||
      serviceUrl.password ||
      (serviceUrl.protocol !== 'https:' && !hostsLocales.includes(serviceUrl.hostname))
    ) {
      throw new Error('BIOMETRIC_SERVICE_URL debe usar HTTPS salvo en localhost y no incluir credenciales.');
    }
  }

  try {
    new Intl.DateTimeFormat('en', { timeZone: config.appTimezone });
  } catch {
    throw new Error('APP_TIMEZONE no es una zona horaria IANA valida.');
  }
}

function biometricIsConfigured() {
  return Boolean(
    config.biometricServiceUrl &&
    config.biometricServiceToken.length >= 32 &&
    config.biometricReferenceSecret.length >= 32
  );
}

module.exports = { config, validateServerConfig, biometricIsConfigured };
