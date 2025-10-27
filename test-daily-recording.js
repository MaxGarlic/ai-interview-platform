import Database from 'better-sqlite3';

// Get recording from database
const db = new Database('.data/sqlite.db');
const recordings = db.prepare('SELECT * FROM recordings ORDER BY createdAt DESC LIMIT 1').all();
db.close();

console.log('=== DATABASE RECORDINGS ===');
console.log(JSON.stringify(recordings, null, 2));

if (recordings.length > 0) {
  const recording = recordings[0];
  const recordingId = recording.dailyRecordingId;
  
  console.log('\n=== TESTING DAILY.CO API ===');
  console.log('Recording ID:', recordingId);
  console.log('Status in DB:', recording.status);
  
  // Test Daily.co API
  const DAILY_API_KEY = process.env.DAILY_API_KEY;
  if (!DAILY_API_KEY) {
    console.error('ERROR: DAILY_API_KEY not found in environment');
    process.exit(1);
  }
  
  console.log('\nFetching from Daily.co API...');
  fetch(`https://api.daily.co/v1/recordings/${recordingId}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${DAILY_API_KEY}`,
    },
  })
    .then(res => {
      console.log('API Response Status:', res.status);
      return res.json();
    })
    .then(data => {
      console.log('\n=== DAILY.CO API RESPONSE ===');
      console.log(JSON.stringify(data, null, 2));
    })
    .catch(err => {
      console.error('ERROR fetching from Daily.co:', err.message);
    });
}

