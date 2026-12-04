const AsistenciaService = require('../services/asistenciaService');
const { asyncHandler } = require('../middlewares/errors');
const {
  validarFiltrosAsistencia,
  validarMuestraHuella,
  validarResultadoBiometrico,
} = require('../middlewares/validation');
const { AppError } = require('../utils/AppError');

const listar = asyncHandler(async (req, res) => {
  const filtros = validarFiltrosAsistencia(req.query);
  res.json(await AsistenciaService.listar(filtros));
});

const resumen = asyncHandler(async (req, res) => {
  res.json(await AsistenciaService.obtenerResumen());
});

const marcar = asyncHandler(async (req, res) => {
  const muestra = validarMuestraHuella(req.body);
  const registro = await AsistenciaService.registrarPorMuestra(muestra);
  res.status(201).json(registro);
});

const recibirIdentificacion = asyncHandler(async (req, res) => {
  const resultado = validarResultadoBiometrico(req.body);
  if (!resultado.reconocida) {
    throw new AppError(422, 'Huella no reconocida en el sistema.', 'BIOMETRIC_NOT_RECOGNIZED');
  }
  const registro = await AsistenciaService.registrarPorReferencia(resultado.referenceId);
  res.status(201).json(registro);
});

module.exports = { listar, resumen, marcar, recibirIdentificacion };