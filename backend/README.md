# Backend - Sistema de Asistencia Biometrica

API REST Node.js/Express con MySQL. No modifica ni necesita cambios visuales en el frontend React.

## Requisitos

- Node.js 20 o superior y npm.
- MySQL 8.0.16 o superior.
- El servicio biometrico externo descrito en la seccion de integracion para enrolar huellas o marcar asistencias.

## Preparacion

Desde la carpeta `backend`:

1. Crear la base de datos configurada en `DB_NAME` (por defecto `asistencia_biometrica`).
2. Ejecutar el esquema desde la raiz del proyecto: `mysql -u <usuario> -p asistencia_biometrica < database/schema.sql`.
3. Copiar `.env.example` a `.env` y completar credenciales locales de MySQL.
4. Instalar dependencias con `npm install`.
5. Iniciar con `npm run dev` o `npm start`.

El servidor valida la conexion MySQL antes de escuchar en el puerto `PORT` (por defecto 4000). La URL que usa el frontend es `http://localhost:4000/api`; se puede cambiar con `VITE_API_URL` en el frontend, sin modificar sus componentes.

Configurar `CORS_ORIGINS` como una lista separada por comas con los origenes exactos del frontend (Vite usa `http://localhost:5173` por defecto). `APP_TIMEZONE` controla la fecha/hora almacenada; el valor predeterminado es `America/Lima`. `ATTENDANCE_LATE_AFTER` define la hora limite de puntualidad, por defecto `09:00`.

El frontend actual no implementa inicio de sesion; limita el acceso a la API de personas y reportes a una red de confianza o protegela con un proxy de autenticacion antes de exponerla. Usa HTTPS para el backend y el servicio biometrico fuera de localhost.

## Endpoints

Las respuestas de error usan `{ "message": "..." }`. Fechas usan `YYYY-MM-DD`; horas usan `HH:mm:ss`.

| Metodo | Ruta | Funcion |
| --- | --- | --- |
| GET | `/api/health` | Comprueba API y conexion MySQL |
| GET | `/api/personas` | Lista personas activas |
| GET | `/api/personas/:id` | Consulta una persona |
| POST | `/api/personas` | Registra una persona; acepta `plantillaHuella` para enrolar con el servicio |
| PUT/PATCH | `/api/personas/:id` | Actualiza `dni`, `nombres`, `apellidos` o `cargo` |
| DELETE | `/api/personas/:id` | Desactiva persona y sus referencias; no borra el historial |
| GET | `/api/asistencias` | Lista registros de hoy por defecto |
| GET | `/api/asistencias?fecha=YYYY-MM-DD` | Filtra por una fecha |
| GET | `/api/asistencias?fechaInicio=YYYY-MM-DD&fechaFin=YYYY-MM-DD` | Filtra por rango |
| GET | `/api/asistencias?personaId=1` | Filtra por persona; se puede combinar con fechas |
| GET | `/api/asistencias/resumen` | Datos del dashboard |
| POST | `/api/asistencias/marcar` | Identifica una muestra por el servicio biometrico y registra asistencia |
| POST | `/api/asistencias/identificacion` | Recibe el resultado de identificacion del servicio biometrico autenticado |

Ejemplo de persona: `{"dni":"74859612","nombres":"Ana","apellidos":"Perez","cargo":"Soporte"}`. Para enrolar, agregar `dedo` (opcional; por defecto `Indice Derecho`) y `plantillaHuella`. El endpoint biometrico existente del frontend manda `{"huella":"..."}` a `/api/asistencias/marcar`.

Los registros alternan `Entrada` y `Salida`, con un maximo de uno de cada tipo por persona y fecha. Un segundo registro del mismo tipo o una tercera marcacion se rechaza con HTTP 409. Solo `Entrada` se evalua para `Puntual`/`Tardanza`.

## Contrato del servicio biometrico

La carpeta `biometric_service/` no contiene un servicio implementado. El backend no simula el lector y no considera que la captura del navegador sea una identidad. Si el servicio no esta configurado o no reconoce la muestra, no registra la asistencia; las imagenes recibidas solo se reenvian en memoria y no se guardan en MySQL ni en logs.

Configurar `BIOMETRIC_SERVICE_URL`, `BIOMETRIC_SERVICE_TOKEN` y `BIOMETRIC_REFERENCE_SECRET` (clave independiente de al menos 32 caracteres). El backend envia `Authorization: Bearer <BIOMETRIC_SERVICE_TOKEN>`:

- `POST {BIOMETRIC_SERVICE_URL}/enrollments`, JSON `{ "personId": 1, "finger": "Indice Derecho", "sample": "<muestra recibida>" }`. Respuesta requerida: `{ "enrolled": true, "referenceId": "id-opaco-del-servicio" }`.
- `POST {BIOMETRIC_SERVICE_URL}/identify`, JSON `{ "sample": "<muestra recibida>" }`. Para exito responde `{ "recognized": true, "referenceId": "id-opaco-del-servicio" }`; si no reconoce, `{ "recognized": false }`.

El backend guarda solo un HMAC-SHA-256 de `referenceId`, nunca la plantilla ni la imagen. La referencia recibida debe coincidir con una persona activa. El servicio tambien puede entregar el resultado al endpoint `/api/asistencias/identificacion` con `Authorization: Bearer <BIOMETRIC_SERVICE_TOKEN>` y JSON `{ "reconocida": true, "referenceId": "id-opaco-del-servicio" }`; el backend comprueba la referencia antes de marcar. El resultado `reconocida: false` nunca crea asistencia.

La muestra de enrolamiento tiene que ser aceptada y transformada por un servicio externo real; con el frontend actual, la captura puede ser una imagen PNG o un valor de modo desarrollo, y el backend no la confia ni la persiste. Para un uso real, el servicio debe validar el formato y rechazar capturas simuladas.

## Pruebas

Ejecutar `npm test` dentro de `backend`. Para una prueba de integracion, configurar MySQL y el servicio biometrico reales, iniciar el backend y consultar `GET /api/health` y los endpoints de la tabla anterior.
