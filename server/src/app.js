const express = require('express');
const cors = require('cors');
const env = require('./config/env');
const routes = require('./routes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

function getAllowedOrigins() {
  const origins = new Set(
    env.clientUrl
      .split(',')
      .map((url) => url.trim())
      .filter(Boolean),
  );
  if (env.nodeEnv === 'development') {
    for (const origin of [...origins]) {
      if (origin.includes('localhost')) origins.add(origin.replace('localhost', '127.0.0.1'));
      if (origin.includes('127.0.0.1')) origins.add(origin.replace('127.0.0.1', 'localhost'));
    }
  }
  return [...origins];
}

app.use(cors({ origin: getAllowedOrigins() }));
app.use(express.json({ limit: '100kb' }));

app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
