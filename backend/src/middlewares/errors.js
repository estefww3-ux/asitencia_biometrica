function asyncHandler(handler) {
  return function wrappedHandler(req, res, next) {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

function notFoundHandler(req, res, next) {
  const error = new Error(`Ruta no encontrada: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'El cuerpo de la solicitud no contiene JSON valido.' });
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ message: 'El cuerpo de la solicitud excede el limite permitido.' });
  }

  if (error.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ message: 'Ya existe un registro con esos datos.' });
  }

  if (error.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(404).json({ message: 'La persona indicada no existe.' });
  }

  const statusCode = Number.isInteger(error.statusCode) ? error.statusCode : 500;
  if (statusCode >= 500 && !error.isOperational) {
    console.error(`[${req.method} ${req.originalUrl}]`, error.stack || error.message);
  }

  return res.status(statusCode).json({
    message: error.isOperational ? error.message : 'Error interno del servidor.',
    ...(error.codePublico ? { code: error.codePublico } : {}),
  });
}

module.exports = { asyncHandler, notFoundHandler, errorHandler };
