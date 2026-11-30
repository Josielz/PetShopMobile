const express = require('express');

const { cors } = require('./middlewares/cors');
const { errorHandler } = require('./middlewares/error-handler');
const { notFound } = require('./middlewares/not-found');
const authRoutes = require('./modules/auth/auth.routes');
const healthRoutes = require('./modules/health/health.routes');
const servicosRoutes = require('./modules/servicos/servicos.routes');

const app = express();

app.use(cors);
app.use(express.json());
app.use('/auth', authRoutes);
app.use('/health', healthRoutes);
app.use('/servicos', servicosRoutes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
