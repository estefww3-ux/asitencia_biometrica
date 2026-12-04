const test = require('node:test');
const assert = require('node:assert/strict');
const { calcularEstado, siguienteTipoAsistencia } = require('../src/utils/asistenciaRules');
const { esFechaValida, obtenerFechaHoraLocal } = require('../src/utils/fechas');

test('una jornada permite Entrada y despues Salida, pero no una tercera marcacion', () => {
  assert.equal(siguienteTipoAsistencia([]), 'Entrada');
  assert.equal(siguienteTipoAsistencia([{ tipo: 'Entrada' }]), 'Salida');
  assert.equal(siguienteTipoAsistencia([{ tipo: 'Entrada' }, { tipo: 'Salida' }]), null);
});

test('solo clasifica tardanza despues de la hora limite de Entrada', () => {
  assert.equal(calcularEstado('Entrada', '09:00:00', '09:00'), 'Puntual');
  assert.equal(calcularEstado('Entrada', '09:00:01', '09:00'), 'Tardanza');
  assert.equal(calcularEstado('Salida', '18:30:00', '09:00'), 'Puntual');
});

test('valida fechas de calendario y respeta la zona horaria configurada', () => {
  assert.equal(esFechaValida('2024-02-29'), true);
  assert.equal(esFechaValida('2025-02-29'), false);
  assert.equal(esFechaValida('2025-2-01'), false);
  assert.deepEqual(
    obtenerFechaHoraLocal(new Date('2025-01-01T04:30:00.000Z'), 'America/Lima'),
    { fecha: '2024-12-31', fechaHora: '2024-12-31 23:30:00', hora: '23:30:00' }
  );
});
