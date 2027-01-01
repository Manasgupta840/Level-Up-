import type { FirebaseOptions } from 'firebase/app'

/* Web settings of the Level Up Firebase project. See docs/firebase-setup.md.
   These values are meant to be public. Access is controlled by firestore.rules.
   Never put a service account key in this project. */
const live: FirebaseOptions | null = {
  apiKey: 'AIzaSyAZN-2ISzvVMHZkRmxhN84hfYFp6rz142k',
  authDomain: 'level-up-24c11.firebaseapp.com',
  projectId: 'level-up-24c11',
  storageBucket: 'level-up-24c11.firebasestorage.app',
  messagingSenderId: '404021224920',
  appId: '1:404021224920:web:2cc51ce4caa79fc892bead',
}

export const useEmulator = import.meta.env.MODE === 'emulator'
export const firebaseConfig: FirebaseOptions | null = useEmulator
  ? { apiKey: 'demo', projectId: 'demo-level-up', authDomain: 'localhost' }
  : live

/** False when there are no settings above. The site then works without accounts. */
export const accountsEnabled = firebaseConfig !== null

/** The public reCAPTCHA Enterprise key that App Check uses for the AI. See "Turning on the AI" in docs/firebase-setup.md. */
export const aiSiteKey: string | null = '6Le4ClYuAAAAAOuWWFfNHTnSMNO5BQTwTcvmh05M'
/** While developing, the AI also shows before it is set up. */
export const aiEnabled = accountsEnabled && (!!aiSiteKey || import.meta.env.DEV)
