import Database from 'better-sqlite3';

const db = new Database('.data/sqlite.db');
const recordings = db.prepare('SELECT * FROM recordings').all();
console.log(JSON.stringify(recordings, null, 2));
db.close();
