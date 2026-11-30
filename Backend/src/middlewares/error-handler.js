function errorHandler(error, _request, response, _next) {
  // Corpo JSON malformado enviado ao express.json().
  if (error.type === 'entity.parse.failed') {
    return response.status(400).json({ message: 'JSON inválido.' });
  }

  const statusCode = Number.isInteger(error.statusCode)
    ? error.statusCode
    : 500;

  // Erros internos usam uma mensagem genérica para não revelar detalhes sensíveis.
  const message =
    statusCode >= 500 ? 'Erro interno do servidor.' : error.message;

  return response.status(statusCode).json({ message });
}

module.exports = { errorHandler };
