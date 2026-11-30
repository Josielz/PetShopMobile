const { corsOrigins } = require('../config/environment');

const ALLOWED_METHODS = 'GET,POST,PUT,PATCH,DELETE,OPTIONS';
const ALLOWED_HEADERS = 'Authorization,Content-Type';

function isOriginAllowed(origin) {
  return corsOrigins.includes('*') || corsOrigins.includes(origin);
}

// Libera o frontend (Vite) para consumir a API a partir de outra porta.
function cors(request, response, next) {
  const origin = request.get('origin');

  if (origin && isOriginAllowed(origin)) {
    response.set('Access-Control-Allow-Origin', origin);
    response.set('Vary', 'Origin');
    response.set('Access-Control-Allow-Methods', ALLOWED_METHODS);
    response.set('Access-Control-Allow-Headers', ALLOWED_HEADERS);
    response.set('Access-Control-Max-Age', '600');
  }

  if (request.method === 'OPTIONS') {
    return response.status(204).end();
  }

  return next();
}

module.exports = { cors };
