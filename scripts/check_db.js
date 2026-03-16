const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://dyofnsydcrxfpnamzgil.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR5b2Zuc3lkY3J4ZnBuYW16Z2lsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM1ODk2OTEsImV4cCI6MjA4OTE2NTY5MX0.ZVh3UTYoqs2noZAwVSj9r-kdbM9iIohJQIh6xYjxGg4';
const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
  const { data: listeners, error: err1 } = await supabase.from('listeners').select('*');
  console.log("ALL LISTENERS:", listeners?.length);
  const { data: pending, error: err2 } = await supabase.from('listeners').select('*').eq('approval_status', 'pending');
  console.log("PENDING LISTENERS:", pending?.length);
  if (pending?.length > 0) {
    console.log("FIRST PENDING:", pending[0]);
  }
}

check();
