const { pool } = require('../config/database');

async function listar(filtros, fechaHoy) {
  const condiciones = [];
  const valores = [];

  if (filtros.fecha) {
    condiciones.push('a.fecha = ?');
    valores.push(filtros.fecha);
  } else {
    if (filtros.fechaInicio) {
      condiciones.push('a.fecha >= ?');
      valores.push(filtros.fechaInicio);
    }
    if (filtros.fechaFin) {
      condiciones.push('a.fecha <= ?');
      valores.push(filtros.fechaFin);
    }
    if (!filtros.fechaInicio && !filtros.fechaFin) {
      condiciones.push('a.fecha = ?');
      valores.push(fechaHoy);
    }
  }

  if (filtros.personaId) {
    condiciones.push('a.persona_id = ?');
    valores.push(filtros.personaId);
  }

  const [rows] = await pool.execute(
    `SELECT a.id, a.persona_id AS personaId, p.dni,
            CONCAT(p.nombres, ' ', p.apellidos) AS nombreCompleto,
            DATE_FORMAT(a.fecha, '%Y-%m-%d') AS fecha,
            TIME_FORMAT(a.registrado_en, '%H:%i:%s') AS hora,
            a.tipo, a.estado
     FROM asistencias a
     INNER JOIN personas p ON p.id = a.persona_id
     WHERE ${condiciones.join(' AND ')}
     ORDER BY a.registrado_en DESC, a.id DESC
     LIMIT 5000`,
    valores
  );
  return rows;
}

async function obtenerResumen(fechaHoy) {
  const [rows] = await pool.execute(
    `SELECT
       (SELECT COUNT(*) FROM personas WHERE activa = 1) AS totalPersonas,
       COUNT(DISTINCT CASE WHEN a.tipo = 'Entrada' THEN a.persona_id END) AS presentesHoy,
       COUNT(CASE WHEN a.tipo = 'Entrada' AND a.estado = 'Tardanza' THEN 1 END) AS tardanzasHoy
     FROM asistencias a
     WHERE a.fecha = ?`,
    [fechaHoy]
  );
  return {
    totalPersonas: Number(rows[0].totalPersonas),
    presentesHoy: Number(rows[0].presentesHoy),
    tardanzasHoy: Number(rows[0].tardanzasHoy),
  };
}

async function buscarPersonaPorReferencia(referenceHash, connection) {
  const [rows] = await connection.execute(
    `SELECT p.id, p.dni, p.nombres, p.apellidos
     FROM referencias_biometricas rb
     INNER JOIN personas p ON p.id = rb.persona_id
     WHERE rb.referencia_hash = UNHEX(?) AND rb.desactivada_en IS NULL AND p.activa = 1
     LIMIT 1
     FOR UPDATE`,
    [referenceHash]
  );
  return rows[0] || null;
}

async function listarDelDia(personaId, fecha, connection) {
  const [rows] = await connection.execute(
    'SELECT tipo FROM asistencias WHERE persona_id = ? AND fecha = ? FOR UPDATE',
    [personaId, fecha]
  );
  return rows;
}

async function crear(datos, connection) {
  const [result] = await connection.execute(
    `INSERT INTO asistencias (persona_id, fecha, registrado_en, tipo, estado)
     VALUES (?, ?, ?, ?, ?)`,
    [datos.personaId, datos.fecha, datos.fechaHora, datos.tipo, datos.estado]
  );
  return result.insertId;
}

module.exports = { listar, obtenerResumen, buscarPersonaPorReferencia, listarDelDia, crear };