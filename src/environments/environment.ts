// The demo project uses the Firebase Local Emulator Suite on this computer.
export const environment = {
  useEmulators: true,
  emulatorPorts: {
    auth: 9099,
    firestore: 8088,
  },
  firebase: {
    apiKey: 'local-demo-key',
    projectId: 'demo-meal-planner',
    authDomain: 'demo-meal-planner.firebaseapp.com',
    appId: '1:1234567890:web:demo',
  },
};
