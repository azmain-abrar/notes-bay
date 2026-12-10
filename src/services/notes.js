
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
  runTransaction,
  updateDoc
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

// Get one note by id (returns null if it does not exist)
export async function getNote(id) {
  const snapshot = await getDoc(doc(db, "notes", id));
  return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null;
}

// Edit a note's details (only the uploader is allowed by firestore.rules)
export async function updateNote(id, fields) {
  return updateDoc(doc(db, "notes", id), {
    ...fields,
    updatedAt: serverTimestamp()
  });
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

// Remove the current user's own rating and update the note's aggregate in one transaction.
export async function removeRating(uid, noteId) {
  const noteRef = doc(db, "notes", noteId);
  const ratingRef = doc(db, "notes", noteId, "ratings", uid);

  return runTransaction(db, async (transaction) => {
    const [noteSnapshot, ratingSnapshot] = await Promise.all([
      transaction.get(noteRef),
      transaction.get(ratingRef)
    ]);

    if (!noteSnapshot.exists()) throw new Error("This note no longer exists.");
    if (!ratingSnapshot.exists()) throw new Error("You have not rated this note.");

    const noteData = noteSnapshot.data();
    const previousRating = Number(ratingSnapshot.data().value || 0);
    const nextTotal = Math.max(0, Number(noteData.ratingTotal || 0) - previousRating);
    const nextCount = Math.max(0, Number(noteData.ratingCount || 0) - 1);

    transaction.delete(ratingRef);
    transaction.update(noteRef, { ratingTotal: nextTotal, ratingCount: nextCount });

    return { ratingTotal: nextTotal, ratingCount: nextCount };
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
