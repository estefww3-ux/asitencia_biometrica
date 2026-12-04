const { config, biometricIsConfigured } = require('../config/env');
const { AppError } = require('../utils/AppError');

async function postJson(path, payload) {
  if (!biometricIsConfigured()) {
    throw new AppError(
      503,
      'El servicio biometrico no esta configurado; no se registro ninguna huella ni asistencia.',
      'BIOMETRIC_UNAVAILABLE'
    );
  }

  let response;
  try {
    response = await fetch(new URL(path, `${config.biometricServiceUrl}/`), {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${config.biometricServiceToken}`,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    throw new AppError(503, 'No fue posible comunicarse con el servicio biometrico.', 'BIOMETRIC_UNAVAILABLE');
  }

  if (!response.ok) {
    throw new AppError(503, 'El servicio biometrico no pudo procesar la solicitud.', 'BIOMETRIC_UNAVAILABLE');
  }

  try {
    return await response.json();
  } catch {
    throw new AppError(502, 'El servicio biometrico devolvio una respuesta invalida.');
  }
}

async function enrolarPersona({ personaId, dedo, muestra }) {
  const result = await postJson('enrollments', {
    personId: personaId,
    finger: dedo,
    sample: muestra,
  });
  if (
    result.enrolled !== true ||
    typeof result.referenceId !== 'string' ||
    !result.referenceId.trim() ||
    result.referenceId.length > 255
  ) {
    throw new AppError(502, 'El servicio biometrico no confirmo el enrolamiento.');
  }
  return result.referenceId.trim();
}

async function identificarPersona(muestra) {
  const result = await postJson('identify', { sample: muestra });
  if (result.recognized === false) {
    return { reconocida: false, referenceId: null };
  }
  if (
    result.recognized !== true ||
    typeof result.referenceId !== 'string' ||
    !result.referenceId.trim() ||
    result.referenceId.length > 255
  ) {
    throw new AppError(502, 'El servicio biometrico devolvio una identificacion invalida.');
  }
  return { reconocida: true, referenceId: result.referenceId.trim() };
}

module.exports = { enrolarPersona, identificarPersona };