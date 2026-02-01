const fs = require('fs');
const path = require('path');

// Write output to a log file
const logFile = path.join(__dirname, '..', 'electron-test.log');
const log = (msg) => {
  const line = new Date().toISOString() + ' ' + msg + '\n';
  fs.appendFileSync(logFile, line);
  console.log(msg);
};

log('=== Electron Test Started ===');
log('Node version: ' + process.version);
log('Electron version: ' + (process.versions.electron || 'undefined'));
log('process.type: ' + process.type);
log('process.electronBinding: ' + typeof process.electronBinding);

// Try requiring electron
try {
  const electron = require('electron');
  log('typeof electron: ' + typeof electron);

  if (typeof electron === 'string') {
    log('ERROR: electron is a string (path), not the API object');
    log('Path: ' + electron);
    log('=== Test Failed ===');
    process.exit(1);
  }

  const { app, BrowserWindow } = electron;
  log('app exists: ' + !!app);
  log('BrowserWindow exists: ' + !!BrowserWindow);

  if (!app) {
    log('ERROR: app is undefined');
    log('=== Test Failed ===');
    process.exit(1);
  }

  app.whenReady().then(() => {
    log('App is ready!');
    const win = new BrowserWindow({ width: 800, height: 600 });
    win.loadURL('data:text/html,<h1 style="font-family:sans-serif;padding:20px">Electron is working!</h1>');
    log('Window created');
    log('=== Test Succeeded ===');
  });

  app.on('window-all-closed', () => {
    log('All windows closed, quitting');
    app.quit();
  });
} catch (e) {
  log('Error: ' + e.message);
  log('Stack: ' + e.stack);
  log('=== Test Failed ===');
  process.exit(1);
}
