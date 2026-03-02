process.on('uncaughtException', (err) => {
  const fs = require('fs');
  fs.writeFileSync('debug_error.txt', err.stack || err.toString());
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  const fs = require('fs');
  fs.writeFileSync('debug_error.txt', (reason && reason.stack) ? reason.stack : String(reason));
  process.exit(1);
});

setTimeout(() => {
  const fs = require('fs');
  if (!fs.existsSync('debug_error.txt')) {
    fs.writeFileSync('debug_error.txt', 'Server started OK - no crash detected in 5s');
  }
}, 5000);

require('./index.js');
