import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'cat.atemps.pmv',
  appName: 'A temps',
  webDir: 'dist',
  backgroundColor: '#ffffff',
  android: { allowMixedContent: process.env.MOBILE_LAN === '1' },
  plugins: {
    SystemBars: { style: 'LIGHT', insetsHandling: 'css', initialViewportFitValueHint: 'cover' },
  },
  // Package the built PMV inside the app. No development server or remote URL.
};

export default config;
