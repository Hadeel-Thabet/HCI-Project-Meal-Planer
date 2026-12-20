import { Injectable } from '@angular/core';
import { initializeApp } from 'firebase/app';
import { connectAuthEmulator, getAuth } from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';
import { environment } from '../../environments/environment';

// Share one Firebase connection across the application's services.
@Injectable({ providedIn: 'root' })
export class FirebaseService {
  // Initialize authentication and the database from the environment settings.
  private app = initializeApp(environment.firebase);
  readonly auth = getAuth(this.app);
  readonly db = getFirestore(this.app);

  // Connect both services to local ports when emulator mode is enabled.
  constructor() {
    if (environment.useEmulators) {
      connectAuthEmulator(this.auth, `http://127.0.0.1:${environment.emulatorPorts.auth}`, {
        disableWarnings: true,
      });
      connectFirestoreEmulator(this.db, '127.0.0.1', environment.emulatorPorts.firestore);
    }
  }
}
