NOTESBAY - UPDATED PROJECT

1. Extract this ZIP.
2. Open the extracted Notesbay folder in VS Code.
3. Create a .env file in the project root (same folder as package.json).
4. Copy the keys from .env.example and fill them with your own Firebase web app configuration.
   Do not share your .env file publicly.
5. In Firebase Console > Authentication > Sign-in method, enable:
   - Email/Password
   - Google
6. In Firestore, create the database and configure your security rules.
7. Open VS Code terminal and run:
   npm install
   npm run dev

LOGIN:
- Email/password works only for accounts that already exist in Firebase Authentication.
- Google sign-in uses Firebase Google provider.
- There is no public Register/Create Account page in this version.
- First-time Google sign-in may automatically create a Firebase Authentication user record.

PDF NOTES:
- This version stores a shareable HTTPS PDF link in Firestore.
- It does not upload PDF bytes to Firebase Storage.
- Upload the PDF to Google Drive, enable link access, and paste its sharing URL.

SIDEBAR:
- Dashboard
- Explore Notes
- Upload Notes
- Logout
My Uploads, Bookmarks and Profile pages still exist as routes, but are not displayed in the sidebar.
