class AppError extends Error {
  constructor(statusCode, message, codePublico) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.codePublico = codePublico;
    this.isOperational = true;
  }
}

module.exports = { AppError };
