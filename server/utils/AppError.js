// A custom error that carries an HTTP status code (404, 401, 403...)
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

export default AppError;