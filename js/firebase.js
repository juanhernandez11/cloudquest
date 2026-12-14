// CloudQuest — Firebase Integration
// Reemplaza api.js para el ranking global con Firestore

// Firebase config
const firebaseConfig = {
  apiKey:            "AIzaSyDm2KqDOmw0rynslAkms9rjcMQBA1c7T9M",
  authDomain:        "cloudquest-b59ba.firebaseapp.com",
  projectId:         "cloudquest-b59ba",
  storageBucket:     "cloudquest-b59ba.firebasestorage.app",
  messagingSenderId: "65640936976",
  appId:             "1:65640936976:web:0ff221f15151097bc87c95"
};

// Load Firebase from CDN (compat version — no bundler needed)
// Scripts must be loaded before this file in HTML

const API = (() => {
  let db = null;

  function getDB() {
    if (!db) {
      firebase.initializeApp(firebaseConfig);
      db = firebase.firestore();
    }
    return db;
  }

  async function saveScore(payload) {
    // payload: { playerName, score, correct, wrong, bestStreak }
    try {
      const firestore = getDB();
      await firestore.collection('scores').add({
        playerName: payload.playerName,
        score:      payload.score,
        correct:    payload.correct   || 0,
        wrong:      payload.wrong     || 0,
        bestStreak: payload.bestStreak|| 0,
        date:       new Date().toISOString().split('T')[0],
        createdAt:  firebase.firestore.FieldValue.serverTimestamp()
      });
      return { ok: true };
    } catch (e) {
      console.error('[CloudQuest] saveScore error:', e);
      return { ok: false, reason: e.message };
    }
  }

  async function getRanking(limit = 20) {
    const firestore = getDB();
    const snap = await firestore
      .collection('scores')
      .orderBy('score', 'desc')
      .limit(limit)
      .get();

    return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }

  return { saveScore, getRanking };
})();
