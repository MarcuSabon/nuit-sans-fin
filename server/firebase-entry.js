import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { onRequest } from 'firebase-functions/v2/https'
import { creerHttpFirebase } from './firebase-http.js'

const index = readFileSync(join(import.meta.dirname, 'index.html'), 'utf8')
export const othilaPreview = onRequest(
  { region: 'europe-west1', invoker: 'public', maxInstances: 1 },
  creerHttpFirebase(index),
)
