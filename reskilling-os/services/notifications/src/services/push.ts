import * as admin from "firebase-admin";

const credsPath = process.env.GOOGLE_APPLICATION_CREDENTIALS || "./firebase-service-account.json";

try {
  // Gracefully handle if the json file isn't physically injected into the dev container yet
  admin.initializeApp({
    credential: admin.credential.cert(credsPath),
  });
  console.log("Firebase Admin initialized.");
} catch (error) {
  console.log("Firebase Admin init skipped (missing credentials file for mock).");
}

export const sendPush = async (token: string, title: string, body: string, data?: any) => {
  try {
    console.log(`[Push] Dispatching to ${token.substring(0, 10)}...: ${title}`);
    
    if (admin.apps.length > 0) {
      await admin.messaging().send({
        token,
        notification: {
          title,
          body,
        },
        data: data || {},
      });
    }
    return true;
  } catch (error) {
    console.error("[Push Error]", error);
    return false;
  }
};
