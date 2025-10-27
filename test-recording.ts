import { getDb } from './server/db';
import { recordings } from './drizzle/schema';
import { desc } from 'drizzle-orm';

async function testRecording() {
  const db = await getDb();
  if (!db) {
    console.error('Database not available');
    return;
  }
  
  const allRecordings = await db.select().from(recordings).orderBy(desc(recordings.createdAt)).limit(1);
  
  console.log('=== DATABASE RECORDINGS ===');
  console.log(JSON.stringify(allRecordings, null, 2));
  
  if (allRecordings.length > 0) {
    const recording = allRecordings[0];
    const recordingId = recording.dailyRecordingId;
    
    console.log('\n=== TESTING DAILY.CO API ===');
    console.log('Recording ID:', recordingId);
    console.log('Status in DB:', recording.status);
    
    const DAILY_API_KEY = process.env.DAILY_API_KEY;
    if (!DAILY_API_KEY) {
      console.error('ERROR: DAILY_API_KEY not found');
      return;
    }
    
    console.log('\nFetching from Daily.co API...');
    try {
      const res = await fetch(`https://api.daily.co/v1/recordings/${recordingId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${DAILY_API_KEY}`,
        },
      });
      
      console.log('API Response Status:', res.status);
      const data = await res.json();
      console.log('\n=== DAILY.CO API RESPONSE ===');
      console.log(JSON.stringify(data, null, 2));
    } catch (err: any) {
      console.error('ERROR:', err.message);
    }
  }
}

testRecording();

