const { pool } = require('../config/database');

async function listarActivas() {
  const [rows] = await pool.execute(
    `SELECT p.id, p.dni, p.nombres, p.apellidos, p.cargo,
            EXISTS (
              SELECT 1 FROM referencias_biometricas rb
              WHERE rb.persona_id = p.id AND rb.desactivada_en IS NULL
            ) AS biometriaActiva
     FROM personas p
     WHERE p.activa = 1
     ORDER BY p.apellidos, p.nombres`
  );
  return rows;
}

async function obtenerPorId(id) {
  const [rows] = await pool.execute(
    `SELECT p.id, p.dni, p.nombres, p.apellidos, p.cargo, p.activa,
            EXISTS (
              SELECT 1 FROM referencias_biometricas rb
              WHERE rb.persona_id = p.id AND rb.desactivada_en IS NULL
            ) AS biometriaActiva
     FROM personas p
     WHERE p.id = ?`,
    [id]
  );
  return rows[0] || null;
}

async function crear(datos, connection = pool) {
  const [result] = await connection.execute(
    'INSERT INTO personas (dni, nombres, apellidos, cargo) VALUES (?, ?, ?, ?)',
    [datos.dni, datos.nombres, datos.apellidos, datos.cargo]
  );
  return result.insertId;
}

async function actualizar(id, datos) {
  const columnas = { dni: 'dni', nombres: 'nombres', apellidos: 'apellidos', cargo: 'cargo' };
  const campos = Object.keys(datos).filter((campo) => columnas[campo]);
  const asignaciones = campos.map((campo) => `${columnas[campo]} = ?`).join(', ');
  const valores = campos.map((campo) => datos[campo]);
  const [result] = await pool.execute(
    `UPDATE personas SET ${asignaciones} WHERE id = ? AND activa = 1`,
    [...valores, id]
  );
  return result.affectedRows > 0;
}

async function desactivar(id, connection = pool) {
  const [result] = await connection.execute(
    'UPDATE personas SET activa = 0 WHERE id = ? AND activa = 1',
    [id]
  );
  return result.affectedRows > 0;
}

module.exports = { listarActivas, obtenerPorId, crear, actualizar, desactivar };