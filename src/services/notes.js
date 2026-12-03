
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  where,
  serverTimestamp,
  setDoc,
  getDoc
} from "firebase/firestore";

import { db } from "../firebase/firebase.config";

// Add a note
export async function addNote(noteData) {
  return addDoc(collection(db, "notes"), {
    ...noteData,
    createdAt: serverTimestamp()
  });
}

// Get all notes
export async function getAllNotes() {
  const snapshot = await getDocs(collection(db, "notes"));

  return snapshot.docs.map(item => ({
    id: item.id,
    ...item.data()
  }));
}

// Get user's uploaded notes
export async function getMyNotes(uid) {
  const q = query(
    collection(db, "notes"),
    where("uploaderId", "==", uid)
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map(item => ({
    id: item.id,
    ...item.data()
  }));
}

// Delete a note
export async function removeNote(id) {
  return deleteDoc(doc(db, "notes", id));
}

// Add bookmark
export async function addBookmark(uid, note) {
  const bookmarkRef = doc(
    db,
    "users",
    uid,
    "bookmarks",
    note.id
  );

  return setDoc(bookmarkRef, {
    noteId: note.id,
    title: note.title,
    subject: note.subject,
    semester: note.semester,
    pdfUrl: note.pdfUrl
  });
}

// Get bookmarks
export async function getBookmarks(uid) {
  const ref = collection(db, "users", uid, "bookmarks");
  const snapshot = await getDocs(ref);

  return snapshot.docs.map(item => ({
    id: item.id,
    ...item.data()
  }));
}

// Remove bookmark
export async function removeBookmark(uid, noteId) {
  const ref = doc(db, "users", uid, "bookmarks", noteId);
  return deleteDoc(ref);
}
