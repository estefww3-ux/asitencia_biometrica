const { timingSafeEqual } = require('node:crypto');
const { config, biometricIsConfigured } = require('../config/env');
const { AppError } = require('../utils/AppError');

function requireBiometricService(req, res, next) {
  if (!config.biometricServiceToken || !config.biometricReferenceSecret) {
    return next(new AppError(503, 'La integracion biometrica no esta configurada.', 'BIOMETRIC_UNAVAILABLE'));
  }

  const supplied = (req.get('authorization') || '').replace(/^Bearer\s+/i, '');
  const expectedBuffer = Buffer.from(config.biometricServiceToken);
  const suppliedBuffer = Buffer.from(supplied);
  if (
    !supplied ||
    suppliedBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(suppliedBuffer, expectedBuffer)
  ) {
    return next(new AppError(401, 'Credenciales del servicio biometrico invalidas.'));
  }

  if (!biometricIsConfigured()) {
    return next(new AppError(503, 'La integracion biometrica no esta configurada.', 'BIOMETRIC_UNAVAILABLE'));
  }
  return next();
}

module.exports = { requireBiometricService };
