// Firebase Auth (Google sign-in). Loaded only by the admin portal, so visitors never download it.
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { app, registerAuth } from './firebase';

export { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';

export const auth = getAuth(app);
registerAuth(auth);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account'
});
