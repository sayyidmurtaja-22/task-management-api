const { AppError, errorResponse } = require('../utils/responseHelper');

const notFoundHandler = (req, res) => {
  return errorResponse(res, 404, `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`);
};

const errorHandler = (err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return errorResponse(res, 400, 'Format JSON pada request body tidak valid');
  }

  if (err instanceof AppError) {
    return errorResponse(res, err.statusCode, err.message, err.errors);
  }

  console.error('[Internal Error]', err);
  return errorResponse(res, 500, 'Terjadi kesalahan internal pada server');
};

module.exports = {
  notFoundHandler,
  errorHandler
};
