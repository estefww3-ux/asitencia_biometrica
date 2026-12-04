const { createHmac } = require('node:crypto');
const { pool } = require('../config/database');
const { config } = require('../config/env');
const Asistencia = require('../models/Asistencia');
const { identificarPersona } = require('./biometricService');
const { AppError } = require('../utils/AppError');
const { obtenerFechaHoraLocal } = require('../utils/fechas');
const { calcularEstado, siguienteTipoAsistencia } = require('../utils/asistenciaRules');

function hashReferencia(referenceId) {
  return createHmac('sha256', config.biometricReferenceSecret)
    .update(referenceId)
    .digest('hex');
}

async function listar(filtros) {
  const hoy = obtenerFechaHoraLocal(new Date(), config.appTimezone).fecha;
  return Asistencia.listar(filtros, hoy);
}

async function obtenerResumen() {
  const hoy = obtenerFechaHoraLocal(new Date(), config.appTimezone).fecha;
  return Asistencia.obtenerResumen(hoy);
}

async function registrarPorMuestra(muestra) {
  const resultado = await identificarPersona(muestra);
  if (!resultado.reconocida) {
    throw new AppError(422, 'Huella no reconocida en el sistema.', 'BIOMETRIC_NOT_RECOGNIZED');
  }
  return registrarPorReferencia(resultado.referenceId);
}

async function registrarPorReferencia(referenceId) {
  const ahora = obtenerFechaHoraLocal(new Date(), config.appTimezone);
  const connection = await pool.getConnection();
  let transactionOpen = false;
  try {
    await connection.beginTransaction();
    transactionOpen = true;
    const persona = await Asistencia.buscarPersonaPorReferencia(
      hashReferencia(referenceId),
      connection
    );
    if (!persona) {
      throw new AppError(
        422,
        'La identificacion biometrica no corresponde a una persona activa.',
        'BIOMETRIC_NOT_RECOGNIZED'
      );
    }

    const registros = await Asistencia.listarDelDia(persona.id, ahora.fecha, connection);
    const tipo = siguienteTipoAsistencia(registros);
    if (!tipo) {
      throw new AppError(409, 'La persona ya registro Entrada y Salida el dia de hoy.');
    }

    const estado = calcularEstado(tipo, ahora.hora, config.attendanceLateAfter);
    const id = await Asistencia.crear({
      personaId: persona.id,
      fecha: ahora.fecha,
      fechaHora: ahora.fechaHora,
      tipo,
      estado,
    }, connection);
    await connection.commit();
    transactionOpen = false;

    return {
      id,
      persona: `${persona.nombres} ${persona.apellidos}`,
      personaId: persona.id,
      dni: persona.dni,
      fecha: ahora.fecha,
      hora: ahora.hora,
      tipo,
      estado,
    };
  } catch (error) {
    if (transactionOpen) {
      await connection.rollback();
    }
    throw error;
  } finally {
    connection.release();
  }
}

module.exports = { listar, obtenerResumen, registrarPorMuestra, registrarPorReferencia, hashReferencia };