// Capacitor offline Android packaging configuration (zero external server required)
// Run `npm i @capacitor/core @capacitor/cli @capacitor/android && npx cap add android`
// or use the included GitHub Actions workflow `.github/workflows/android-aab.yml` for $0 cloud AAB builds.
const config = {
  appId: 'com.stylelens.workbench',
  appName: 'StyleLens',
  webDir: 'dist',
  bundledWebRuntime: false,
  android: {
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
    backgroundColor: '#121212',
  },
};

export default config;
