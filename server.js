'use strict';

const express = require('express');
const path = require('path');

const app = express();
const publicDirectory = path.join(__dirname, 'public');
const port = Number(process.env.PORT) || 3000;

app.use(express.static(publicDirectory));

app.listen(port, '0.0.0.0', () => {
  console.log(`Racer Mania is listening on port ${port}`);
});
