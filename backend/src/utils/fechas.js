function esFechaValida(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function obtenerFechaHoraLocal(date = new Date(), timeZone = 'America/Lima') {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return {
    fecha: `${values.year}-${values.month}-${values.day}`,
    fechaHora: `${values.year}-${values.month}-${values.day} ${values.hour}:${values.minute}:${values.second}`,
    hora: `${values.hour}:${values.minute}:${values.second}`,
  };
}

module.exports = { esFechaValida, obtenerFechaHoraLocal };
