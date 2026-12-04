function siguienteTipoAsistencia(registros) {
  const tipos = new Set(registros.map((registro) => registro.tipo));
  if (tipos.size === 0) {
    return 'Entrada';
  }
  if (tipos.size === 1 && tipos.has('Entrada')) {
    return 'Salida';
  }
  return null;
}

function calcularEstado(tipo, hora, horaLimite) {
  if (tipo !== 'Entrada') {
    return 'Puntual';
  }
  return hora > `${horaLimite}:00` ? 'Tardanza' : 'Puntual';
}

module.exports = { siguienteTipoAsistencia, calcularEstado };
