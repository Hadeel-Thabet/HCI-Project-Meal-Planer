import { Injectable } from '@angular/core';
import { initializeApp } from 'firebase/app';
import { connectAuthEmulator, getAuth } from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class FirebaseService {
  private app = initializeApp(environment.firebase);
  readonly auth = getAuth(this.app);
  readonly db = getFirestore(this.app);

  constructor() {
    if (environment.useEmulators) {
      connectAuthEmulator(this.auth, `http://127.0.0.1:${environment.emulatorPorts.auth}`, {
        disableWarnings: true,
      });
      connectFirestoreEmulator(this.db, '127.0.0.1', environment.emulatorPorts.firestore);
    }
  }
}
