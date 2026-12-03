// Accès à la collection `messages`. Exemple : await addMessage('Bonjour')
import { addDoc, collection, doc, serverTimestamp, setDoc } from 'firebase/firestore'
import { db, isFirebaseConfigured } from './firebase'

export const firebaseConfigure = isFirebaseConfigured

export async function addMessage(text) {
  if (!db) throw new Error('Firebase non configuré')
  await addDoc(collection(db, 'messages'), { text, createdAt: serverTimestamp() })
}

// Envoi avec un identifiant choisi par le navigateur (cartes postales de la traversée) :
// renvoyer la même carte ne crée pas de doublon. Les règles n'autorisent que la création,
// donc un second envoi d'une carte déjà arrivée échoue avec « permission-denied ».
export async function envoyerMessage(id, text) {
  if (!db) throw new Error('Firebase non configuré')
  await setDoc(doc(db, 'messages', id), { text, createdAt: serverTimestamp() })
}
