const { AppError } = require('../utils/AppError');
const { esFechaValida } = require('../utils/fechas');

const DEDOS_PERMITIDOS = [
  'Indice Derecho',
  'Pulgar Derecho',
  'Indice Izquierdo',
  'Pulgar Izquierdo',
];

function validarIdPersona(value) {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id < 1) {
    throw new AppError(400, 'El identificador de persona no es valido.');
  }
  return id;
}

function validarDatosPersona(input, { parcial = false } = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new AppError(400, 'El cuerpo de la solicitud debe ser un objeto JSON.');
  }

  const campos = ['dni', 'nombres', 'apellidos', 'cargo'];
  const desconocidos = Object.keys(input).filter(
    (key) => !campos.includes(key) && !['dedo', 'plantillaHuella'].includes(key)
  );
  if (desconocidos.length) {
    throw new AppError(400, `Campo(s) no permitido(s): ${desconocidos.join(', ')}.`);
  }

  if (parcial && !campos.some((campo) => Object.hasOwn(input, campo))) {
    throw new AppError(400, 'Indica al menos un dato de persona para actualizar.');
  }

  const datos = {};
  for (const campo of campos) {
    if (!Object.hasOwn(input, campo)) {
      if (!parcial) {
        throw new AppError(400, `El campo ${campo} es obligatorio.`);
      }
      continue;
    }

    if (typeof input[campo] !== 'string' || !input[campo].trim()) {
      throw new AppError(400, `El campo ${campo} debe ser texto y no puede estar vacio.`);
    }
    datos[campo] = input[campo].trim();
  }

  if (datos.dni && !/^\d{8}$/.test(datos.dni)) {
    throw new AppError(400, 'El DNI debe contener exactamente 8 digitos.');
  }
  for (const campo of ['nombres', 'apellidos', 'cargo']) {
    if (datos[campo] && datos[campo].length > 120) {
      throw new AppError(400, `El campo ${campo} no puede superar 120 caracteres.`);
    }
  }

  if (Object.hasOwn(input, 'dedo')) {
    if (!DEDOS_PERMITIDOS.includes(input.dedo)) {
      throw new AppError(400, 'El dedo indicado no es valido.');
    }
    datos.dedo = input.dedo;
  }

  if (Object.hasOwn(input, 'plantillaHuella')) {
    if (
      typeof input.plantillaHuella !== 'string' ||
      input.plantillaHuella.trim().length === 0 ||
      input.plantillaHuella.length > 5 * 1024 * 1024
    ) {
      throw new AppError(400, 'La muestra biometrica esta vacia o excede el limite permitido.');
    }
    datos.plantillaHuella = input.plantillaHuella;
  }

  return datos;
}

function validarFiltrosAsistencia(query) {
  const filtros = {};
  for (const parametro of ['fecha', 'fechaInicio', 'fechaFin']) {
    if (query[parametro] !== undefined && query[parametro] !== '') {
      if (!esFechaValida(query[parametro])) {
        throw new AppError(400, `${parametro} debe tener una fecha valida con formato YYYY-MM-DD.`);
      }
      filtros[parametro] = query[parametro];
    }
  }

  if (filtros.fechaInicio && filtros.fechaFin && filtros.fechaInicio > filtros.fechaFin) {
    throw new AppError(400, 'fechaInicio no puede ser posterior a fechaFin.');
  }

  if (query.personaId !== undefined && query.personaId !== '') {
    filtros.personaId = validarIdPersona(query.personaId);
  }
  return filtros;
}

function validarMuestraHuella(input) {
  if (
    !input ||
    typeof input !== 'object' ||
    typeof input.huella !== 'string' ||
    input.huella.trim().length === 0 ||
    input.huella.length > 5 * 1024 * 1024
  ) {
    throw new AppError(400, 'Se requiere una muestra biometrica valida.');
  }
  return input.huella;
}

function validarResultadoBiometrico(input) {
  if (!input || typeof input !== 'object' || typeof input.reconocida !== 'boolean') {
    throw new AppError(400, 'El resultado biometrico debe indicar reconocida como booleano.');
  }
  if (input.reconocida && (
    typeof input.referenceId !== 'string' ||
    !input.referenceId.trim() ||
    input.referenceId.length > 255
  )) {
    throw new AppError(400, 'El resultado reconocido requiere una referencia valida.');
  }
  return {
    reconocida: input.reconocida,
    referenceId: input.reconocida ? input.referenceId.trim() : null,
  };
}

module.exports = {
  DEDOS_PERMITIDOS,
  validarIdPersona,
  validarDatosPersona,
  validarFiltrosAsistencia,
  validarMuestraHuella,
  validarResultadoBiometrico,
};
