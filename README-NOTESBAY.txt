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
- My Uploads (edit or delete your own notes)
- Logout
Bookmarks and Profile pages still exist as routes, but are not displayed in the sidebar.

FIRESTORE STAR-RATING SETUP
---------------------------
The 1–5 star rating feature writes each user's rating to:
  notes/{noteId}/ratings/{userId}
and updates ratingTotal/ratingCount on the parent note in one Firestore transaction.

If the app shows a permission-denied error when saving a rating, publish the included
firestore.rules file in Firebase Console:
  1. Open Firebase Console and select this project.
  2. Open Firestore Database > Rules.
  3. Replace the rules with the contents of firestore.rules.
  4. Click Publish.

These rules allow public note reading, signed-in note creation, uploader-only note
deletion, and signed-in users to create/update only their own 1–5 star rating.
They allow authenticated clients to update only ratingTotal/ratingCount on a note.
