'use strict';

const { createApp } = require('./app');

const port = Number(process.env.PORT) || 3000;
const { app } = createApp();

app.listen(port, () => {
  console.log(`India RBI Payment Operators API listening on http://localhost:${port}`);
});
