const { createHmac } = require('node:crypto');
const { pool } = require('../config/database');
const { config, biometricIsConfigured } = require('../config/env');
const Persona = require('../models/Persona');
const { enrolarPersona } = require('./biometricService');
const { AppError } = require('../utils/AppError');

function hashReferencia(referenceId) {
  return createHmac('sha256', config.biometricReferenceSecret)
    .update(referenceId)
    .digest('hex');
}

async function listar() {
  return Persona.listarActivas();
}

async function obtener(id) {
  const persona = await Persona.obtenerPorId(id);
  if (!persona) {
    throw new AppError(404, 'Persona no encontrada.');
  }
  return persona;
}

async function crear(datos) {
  const connection = await pool.getConnection();
  let transactionOpen = false;
  try {
    await connection.beginTransaction();
    transactionOpen = true;
    const personaId = await Persona.crear(datos, connection);

    if (datos.plantillaHuella) {
      if (!biometricIsConfigured()) {
        throw new AppError(
          503,
          'El servicio biometrico no esta configurado; no se registro la persona ni su muestra.',
          'BIOMETRIC_UNAVAILABLE'
        );
      }

      const referenceId = await enrolarPersona({
        personaId,
        dedo: datos.dedo || 'Indice Derecho',
        muestra: datos.plantillaHuella,
      });
      await connection.execute(
        'INSERT INTO referencias_biometricas (persona_id, dedo, referencia_hash) VALUES (?, ?, UNHEX(?))',
        [personaId, datos.dedo || 'Indice Derecho', hashReferencia(referenceId)]
      );
    }

    await connection.commit();
    transactionOpen = false;
    return {
      id: personaId,
      dni: datos.dni,
      nombres: datos.nombres,
      apellidos: datos.apellidos,
      cargo: datos.cargo,
      activa: 1,
      biometriaActiva: Boolean(datos.plantillaHuella),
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

async function actualizar(id, datos) {
  const persona = await obtener(id);
  const updated = await Persona.actualizar(id, datos);
  if (!updated) {
    throw new AppError(404, 'Persona no encontrada o inactiva.');
  }
  return { ...persona, ...datos };
}

async function desactivar(id) {
  const connection = await pool.getConnection();
  let transactionOpen = false;
  try {
    await connection.beginTransaction();
    transactionOpen = true;
    const desactivada = await Persona.desactivar(id, connection);
    if (!desactivada) {
      throw new AppError(404, 'Persona no encontrada o ya desactivada.');
    }
    await connection.execute(
      'UPDATE referencias_biometricas SET desactivada_en = CURRENT_TIMESTAMP WHERE persona_id = ? AND desactivada_en IS NULL',
      [id]
    );
    await connection.commit();
    transactionOpen = false;
  } catch (error) {
    if (transactionOpen) {
      await connection.rollback();
    }
    throw error;
  } finally {
    connection.release();
  }
}

module.exports = { listar, obtener, crear, actualizar, desactivar, hashReferencia };
