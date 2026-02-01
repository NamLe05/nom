const electron = require('electron');

console.log('Electron module:', electron);
console.log('Keys:', Object.keys(electron));
console.log('process.type:', process.type);

// Try getting app directly
const app = electron.app;
console.log('app:', app);

// If we're in the main process, try this
if (process.type === 'browser') {
  console.log('In main process');
  app.whenReady().then(() => {
    console.log('App ready');
    const { BrowserWindow } = electron;
    const win = new BrowserWindow({ width: 800, height: 600 });
    win.loadURL('https://electronjs.org');
  });
} else if (process.type === undefined) {
  console.log('process.type is undefined - might be a loading issue');
}
