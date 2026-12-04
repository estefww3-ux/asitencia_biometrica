const app = require('./app');
const { config, validateServerConfig } = require('./config/env');
const { pool, verifyDatabaseConnection } = require('./config/database');

async function iniciarServidor() {
  validateServerConfig();
  await verifyDatabaseConnection();

  const server = app.listen(config.port, () => {
    console.log(`API disponible en http://localhost:${config.port}`);
  });

  const cerrarServidor = () => {
    server.close(async (error) => {
      if (error) {
        console.error('Error al cerrar el servidor:', error);
        process.exitCode = 1;
      }
      await pool.end();
    });
  };
  process.once('SIGINT', cerrarServidor);
  process.once('SIGTERM', cerrarServidor);
}

iniciarServidor().catch(async (error) => {
  console.error('No se pudo iniciar el backend:', error.message);
  await pool.end();
  process.exitCode = 1;
});
