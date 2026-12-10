
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  where,
  serverTimestamp,
  getDoc,
  runTransaction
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

// Rate a note from 1 to 5. Each user can submit one rating and update it later.
export async function rateNote(uid, noteId, rating) {
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new Error("Rating must be between 1 and 5.");
  }

  const noteRef = doc(db, "notes", noteId);
  const ratingRef = doc(db, "notes", noteId, "ratings", uid);

  return runTransaction(db, async (transaction) => {
    const [noteSnapshot, ratingSnapshot] = await Promise.all([
      transaction.get(noteRef),
      transaction.get(ratingRef)
    ]);

    if (!noteSnapshot.exists()) throw new Error("This note no longer exists.");

    const noteData = noteSnapshot.data();
    const previousRating = ratingSnapshot.exists() ? ratingSnapshot.data().value : null;
    const currentTotal = Number(noteData.ratingTotal || 0);
    const currentCount = Number(noteData.ratingCount || 0);
    const nextTotal = currentTotal - (previousRating || 0) + rating;
    const nextCount = currentCount + (previousRating ? 0 : 1);

    transaction.set(ratingRef, { value: rating, userId: uid });
    transaction.update(noteRef, { ratingTotal: nextTotal, ratingCount: nextCount });

    return { rating, ratingTotal: nextTotal, ratingCount: nextCount };
  });
}

// Get the current user's ratings for the notes currently displayed.
export async function getUserRatings(uid, noteIds) {
  const entries = await Promise.all(noteIds.map(async (noteId) => {
    const ratingRef = doc(db, "notes", noteId, "ratings", uid);
    const snapshot = await getDoc(ratingRef);
    return [noteId, snapshot.exists() ? Number(snapshot.data().value) : 0];
  }));

  return Object.fromEntries(entries);
}
