const PersonaService = require('../services/personaService');
const { asyncHandler } = require('../middlewares/errors');
const { AppError } = require('../utils/AppError');
const { validarDatosPersona, validarIdPersona } = require('../middlewares/validation');

const listar = asyncHandler(async (req, res) => {
  res.json(await PersonaService.listar());
});

const obtener = asyncHandler(async (req, res) => {
  const id = validarIdPersona(req.params.id);
  res.json(await PersonaService.obtener(id));
});

const crear = asyncHandler(async (req, res) => {
  const datos = validarDatosPersona(req.body);
  if (datos.dedo && !datos.plantillaHuella) {
    throw new AppError(400, 'No se puede asociar un dedo sin una muestra biometrica.');
  }
  const persona = await PersonaService.crear(datos);
  res.status(201).json({
    message: 'Persona registrada correctamente.',
    ...persona,
  });
});

const actualizar = asyncHandler(async (req, res) => {
  const id = validarIdPersona(req.params.id);
  const datos = validarDatosPersona(req.body, { parcial: true });
  if (datos.plantillaHuella || datos.dedo) {
    throw new AppError(400, 'Para actualizar datos de persona no se aceptan muestras biometricas.');
  }
  res.json(await PersonaService.actualizar(id, datos));
});

const desactivar = asyncHandler(async (req, res) => {
  const id = validarIdPersona(req.params.id);
  await PersonaService.desactivar(id);
  res.json({ message: 'Persona desactivada correctamente.' });
});

module.exports = { listar, obtener, crear, actualizar, desactivar };