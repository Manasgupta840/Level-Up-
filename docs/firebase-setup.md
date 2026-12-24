# Connecting Firebase (one time)

Stay on the free **Spark** plan. It has no end date and needs no payment card. Skip any offer to upgrade to **Blaze** or to start a Google Cloud free trial. Menu names in Firebase may differ slightly from the ones below.

1. Open https://console.firebase.google.com and sign in with your Google account.
2. Choose **Create a project** and name it `level-up`. Google Analytics is not needed, so turn it off.
3. **Turn on Google sign-in:** open **Authentication**, choose **Get started**, then **Sign-in method**, then **Google**. Enable it, pick a support email and save. Students may see this email when they sign in.
4. **Create the database:** open **Firestore Database** and choose **Create database**. Use the Standard edition, the default name and a location near your students, such as `asia-south1` (Mumbai). The location cannot be changed later. Start in **production mode**.
5. **Add the security rules:** in Firestore, open the **Rules** tab, replace everything with the contents of `firestore.rules` from this project, and publish. Without this step, progress will not save.
6. **Get the web settings:** open **Project settings**, go to **Your apps**, and add a **Web** app (`</>`). Do not tick Firebase Hosting. Copy the `firebaseConfig` values.
7. Paste them into `src/lib/firebaseConfig.ts` in place of `null`:

   ```ts
   const live: FirebaseOptions | null = {
     apiKey: '...',
     authDomain: '...',
     projectId: '...',
     appId: '...',
   }
   ```

8. **After the site is online:** in **Authentication**, open **Settings**, then **Authorized domains**, and add your site address, for example `level-up.pages.dev`.

The web settings are meant to be public. Never share or add a **service account key** (a JSON file containing `private_key`).

## Testing without the real project

With the Firebase command line tools and Java installed, run `firebase emulators:start --only auth,firestore --project demo-level-up` in one terminal and `npm run dev:emulator` in another. Then open http://localhost:5179.
