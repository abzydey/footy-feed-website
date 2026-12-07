import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'au.fullset.app',
  appName: 'Full Set',
  webDir: 'dist',
  plugins: {
    // Show the banner, sound and badge for a push that arrives while the app
    // is open, as when it's closed (the web view can't show one itself).
    FirebaseMessaging: {
      presentationOptions: ['badge', 'sound', 'alert'],
    },
  },
};

export default config;
