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

The web settings are meant to be public. Never add a **service account key** (a JSON file containing `private_key`) to this project, and never send it to anyone. Its only place is the GitHub secret below.

## Publishing the rules automatically (one time)

When a changed `firestore.rules` reaches `main`, GitHub tests it on a temporary database and then publishes it to Firebase. If a test fails, nothing is published. The steps are in `.github/workflows/firestore-rules.yml`. It needs a key that can change only the rules:

1. **Create the account for GitHub:** open https://console.cloud.google.com/iam-admin/serviceaccounts and select the Firebase project at the top. Choose **Create service account** and name it `github-rules`. Give it one role, **Firebase Rules Admin**, and finish.
2. **Make a place for the key:** in the GitHub repository, open **Settings**, then **Environments**, and create one named `firebase`. Under **Deployment branches and tags**, choose **Selected branches and tags** and add `main`. Now no other branch can use the key.
3. **Create the key:** back in Google Cloud, open the `github-rules` account, then **Keys**, **Add key**, **Create new key**, **JSON**. A file downloads.
4. **Save the key:** in the `firebase` environment on GitHub, choose **Add environment secret**. Name it `FIREBASE_SERVICE_ACCOUNT`, paste the whole file as the value and save.
5. **Delete the downloaded file** and empty the Trash.

To publish by hand, open **Actions** on GitHub, choose **Firestore rules**, then **Run workflow** on `main`. The results of every run are there too.

Rules edited directly in the Firebase console are overwritten by the next publish, so always change `firestore.rules` instead. If the key may have leaked, delete it under **Keys** in Google Cloud and repeat steps 3 to 5.

## Turning on the AI (one time)

The AI page and the Explain buttons stay hidden on the live site until step 6. Stay on the **Spark** plan, so no card is needed. Read "Limits and risks" under AI in `docs/design.md` first.

1. **Turn on AI Logic:** in Firebase, open **AI Services**, then **AI Logic**, and choose **Get started**. Pick the **Gemini Developer API**.
2. **Create a reCAPTCHA key:** open https://console.cloud.google.com/security/recaptcha and select the same project. Turn on the reCAPTCHA Enterprise API if asked. Create a key of type **Web**, add the live site's address as the domain, and leave the checkbox challenge off. Never add `localhost`.
3. **Connect the key:** in Firebase, open **Security**, then **App Check**, then **Apps**. Register the web app with that key.
4. **Protect the AI:** under **App Check**, then **APIs**, open **Firebase AI Logic**. Baseline protection must be **Enforced**. Turn on replay protection too, because the site already supports it. Leave Firestore and Authentication unenforced.
5. **Limit its use:** in the AI Logic settings, allow only signed-in users (authenticated-users mode). In Google Cloud, open the **Firebase AI Logic API**, then **Manage**, then **Quotas & System Limits**, filter by the name "Generate content requests per minute per project per user per minute per user per region", and lower every region from 100 to 5. In AI Logic's settings, also turn off **AI monitoring**, because the privacy page does not mention it.
6. **Add the key to the site:** paste it into `src/lib/firebaseConfig.ts` as `aiSiteKey`, in place of `null`. This key is public.

**To try the real AI on your computer:** run `npm run dev` and ask the AI something. The browser console prints an App Check debug token. Add it in Firebase under **App Check**, **Apps**, **Manage debug tokens**, then ask again. Keep the token private and never add it to this project.

## Testing without the real project

With the Firebase command line tools and Java 25 or newer installed, run `firebase emulators:start --only auth,firestore --project demo-level-up` in one terminal and `npm run dev:emulator` in another. Then open http://localhost:5179. The AI gives a fixed sample answer there and prints what it would send in the browser console at the Verbose level. A question with "test limit" or "test blocked" shows those problems.

To test only the rules, run `firebase emulators:exec --only firestore --project demo-level-up "npm run test:rules"`. When a rule changes, add a check for it in `scripts/test-rules.mjs`.
