# NotesBay 📚

**NotesBay** is a web-based note-sharing platform designed to help students explore, share, and organize academic study materials in one place.

Students can explore notes, search by subject or semester, upload note links, and bookmark useful resources.

## ✨ Features

- **Authentication:** Sign in using Email & Password or Google.
- **Dashboard:** View available notes and personal uploads.
- **Explore Notes:** Browse and search notes by title, subject, department, and semester.
- **Upload Notes:** Share academic notes using Google Drive PDF links.
- **My Uploads:** Manage your uploaded notes.
- **Bookmarks:** Save useful notes for quick access.
- **Profile:** View user profile information.
- **Protected Routes:** Restrict private pages to authenticated users.

## 🛠️ Technologies Used

- React
- Vite
- Tailwind CSS
- Firebase Authentication
- Cloud Firestore
- React Router DOM
- Lucide React

## 📂 Project Setup

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/NotesBay.git
```

### 2. Open the project folder

```bash
cd NotesBay
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure Firebase

Create a `.env` file in the project root directory.

Add your Firebase configuration:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

Enable Email/Password and Google sign-in methods in Firebase Authentication.

Set up Cloud Firestore in your Firebase project.

### 5. Start the development server

```bash
npm run dev
```

Open the local URL shown in your terminal.

## 🏗️ Build for Production

```bash
npm run build
```

To preview the production build:

```bash
npm run preview
```

The production files will be generated inside the `dist` folder.


## 📄 Notes Storage

NotesBay uses Google Drive PDF links for sharing study materials. Users should make their shared PDF files accessible through the appropriate link-sharing permissions.

## 🔐 Security

- Keep your `.env` file private.
- Never commit Firebase credentials or private configuration files.
- Configure Firestore Security Rules to protect user data.

## 👨‍💻 Author

**Azmain Abrar**

GitHub: https://github.com/azmain-abrar

---

*NotesBay — Share Knowledge, Learn Together.*