const test = require('node:test');
const assert = require('node:assert/strict');
const {
  validarDatosPersona,
  validarFiltrosAsistencia,
  validarMuestraHuella,
  validarResultadoBiometrico,
} = require('../src/middlewares/validation');

test('valida y normaliza los datos usados por el formulario de personas', () => {
  assert.deepEqual(
    validarDatosPersona({
      dni: '74859612',
      nombres: ' Ana ',
      apellidos: ' Perez ',
      cargo: ' Soporte ',
      dedo: 'Indice Derecho',
      plantillaHuella: 'captura',
    }),
    {
      dni: '74859612',
      nombres: 'Ana',
      apellidos: 'Perez',
      cargo: 'Soporte',
      dedo: 'Indice Derecho',
      plantillaHuella: 'captura',
    }
  );
  assert.throws(() => validarDatosPersona({
    dni: '123',
    nombres: 'Ana',
    apellidos: 'Perez',
    cargo: 'Soporte',
  }), /DNI/);
});

test('rechaza rangos de fechas invalidos y permite filtrar por persona', () => {
  assert.deepEqual(validarFiltrosAsistencia({
    fechaInicio: '2025-01-01',
    fechaFin: '2025-01-31',
    personaId: '4',
  }), {
    fechaInicio: '2025-01-01',
    fechaFin: '2025-01-31',
    personaId: 4,
  });
  assert.throws(() => validarFiltrosAsistencia({
    fechaInicio: '2025-02-01',
    fechaFin: '2025-01-31',
  }), /posterior/);
});

test('no convierte muestras ni respuestas negativas del servicio en una identidad', () => {
  assert.equal(validarMuestraHuella({ huella: 'muestra-no-verificada' }), 'muestra-no-verificada');
  assert.deepEqual(validarResultadoBiometrico({ reconocida: false }), {
    reconocida: false,
    referenceId: null,
  });
  assert.throws(() => validarResultadoBiometrico({ reconocida: true }), /referencia/);
});
