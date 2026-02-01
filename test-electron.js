const { app, BrowserWindow } = require('electron');

console.log('Electron version:', process.versions.electron);
console.log('App:', app);
console.log('App.isPackaged:', app.isPackaged);

app.whenReady().then(() => {
  const win = new BrowserWindow({ width: 800, height: 600 });
  win.loadURL('https://electronjs.org');
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
