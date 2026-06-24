import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envPath = path.join(__dirname, '../.env');

const envConfig = fs.readFileSync(envPath, 'utf8');
envConfig.split('\n').forEach(line => {
  const match = line.match(/^([^=]+)=(.*)$/);
  if (match) {
    process.env[match[1]] = match[2];
  }
});

import { getAdmin, initFirebase } from './config/firebase.js';

async function checkNotes() {
  initFirebase();
  const db = getAdmin().firestore();
  const snap = await db.collection('notes').get();
  snap.forEach(doc => {
    console.log(doc.id, '=>', doc.data().status, doc.data().errorMessage);
  });
  process.exit(0);
}

checkNotes().catch(console.error);
