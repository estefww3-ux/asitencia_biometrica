CREATE TABLE IF NOT EXISTS personas (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  dni CHAR(8) NOT NULL,
  nombres VARCHAR(120) NOT NULL,
  apellidos VARCHAR(120) NOT NULL,
  cargo VARCHAR(120) NOT NULL,
  activa TINYINT(1) NOT NULL DEFAULT 1,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_personas_dni (dni),
  KEY idx_personas_activa_nombre (activa, apellidos, nombres)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS referencias_biometricas (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  persona_id BIGINT UNSIGNED NOT NULL,
  dedo VARCHAR(40) NOT NULL,
  referencia_hash BINARY(32) NOT NULL,
  creada_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  desactivada_en DATETIME NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_referencias_biometricas_hash (referencia_hash),
  KEY idx_referencias_biometricas_persona (persona_id, desactivada_en),
  CONSTRAINT fk_referencias_biometricas_persona
    FOREIGN KEY (persona_id) REFERENCES personas (id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS asistencias (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  persona_id BIGINT UNSIGNED NOT NULL,
  fecha DATE NOT NULL,
  registrado_en DATETIME(3) NOT NULL,
  tipo ENUM('Entrada', 'Salida') NOT NULL,
  estado ENUM('Puntual', 'Tardanza') NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_asistencias_persona_fecha_tipo (persona_id, fecha, tipo),
  KEY idx_asistencias_fecha_hora (fecha, registrado_en),
  CONSTRAINT fk_asistencias_persona
    FOREIGN KEY (persona_id) REFERENCES personas (id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
