import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.angelmartinfdez.apptracking',
  appName: 'App Tracking',
  webDir: 'dist/app-tracking-front/browser',
  server: {
    androidScheme: 'https',
  },
};

export default config;
