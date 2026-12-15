// Public Firebase Web App client configuration.
// Supports optional VITE_FIREBASE_* overrides in Vercel Environment Variables
// and avoids relying on root firebase-applet-config.json at bundle time.
export const firebaseConfig = {
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'opportune-legacy-0vxch',
  appId:
    import.meta.env.VITE_FIREBASE_APP_ID ||
    '1:510476539373:web:7dba2fde936416fcba83e4',
  apiKey:
    import.meta.env.VITE_FIREBASE_API_KEY ||
    'AIzaSyAnGmoIY_lPl5Jw_-6THQprdKM264w6cZc',
  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ||
    'opportune-legacy-0vxch.firebaseapp.com',
  firestoreDatabaseId:
    import.meta.env.VITE_FIREBASE_FIRESTORE_DATABASE_ID ||
    'ai-studio-9daa70a6-22e9-475c-90ba-950c3884bc64',
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ||
    'opportune-legacy-0vxch.firebasestorage.app',
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '510476539373',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || '',
};
