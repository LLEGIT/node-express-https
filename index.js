const express = require('express');
const https = require('https');
const fs = require('fs');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000; // Default port for HTTP
const httpsPort = process.env.HTTPS_PORT || 3443; // Default port for HTTPS

// Read SSL certificate files
const privateKey = fs.readFileSync(
  path.join(__dirname, 'ssl', 'key.pem'),
  'utf8'
);
const certificate = fs.readFileSync(
  path.join(__dirname, 'ssl', 'cert.pem'),
  'utf8'
);

const credentials = { key: privateKey, cert: certificate };

// Middleware to redirect HTTP to HTTPS
app.use((req, res, next) => {
  if (req.header('x-forwarded-proto') !== 'https') {
    // For local development, check if the request is coming from HTTP server
    if (req.get('host') === `localhost:${port}`) {
      return res.redirect(`https://localhost:${httpsPort}${req.url}`);
    }
  }
  next();
});

app.get('/', (req, res) => {
  res.send('Hello World! This is served over HTTPS!');
});

// Create HTTPS server
const httpsServer = https.createServer(credentials, app);

httpsServer.listen(httpsPort, () => {
  console.log(`HTTPS Server running on https://localhost:${httpsPort}`);
});

// HTTP server that redirects to HTTPS
const httpApp = express();

// Redirect all HTTP traffic to HTTPS
httpApp.use((req, res) => {
  res.redirect(`https://localhost:${httpsPort}${req.url}`);
});

httpApp.listen(port, () => {
  console.log(
    `HTTP Server running on http://localhost:${port} (redirects to HTTPS)`
  );
});
