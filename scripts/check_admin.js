const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://dyofnsydcrxfpnamzgil.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR5b2Zuc3lkY3J4ZnBuYW16Z2lsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM1ODk2OTEsImV4cCI6MjA4OTE2NTY5MX0.ZVh3UTYoqs2noZAwVSj9r-kdbM9iIohJQIh6xYjxGg4';
const supabase = createClient(supabaseUrl, supabaseKey);

async function checkAndFixAdmin() {
  // First, find the user
  const { data: users, error: err1 } = await supabase.from('profiles').select('*').eq('email', 'admin@solace.com');
  
  if (users?.length > 0) {
    const adminUser = users[0];
    console.log("Found profile for admin@solace.com. Current role:", adminUser.role);
    
    if (adminUser.role !== 'admin') {
      console.log("Fixing role to 'admin'...");
      const { data: updated, error: err2 } = await supabase
        .from('profiles')
        .update({ role: 'admin' })
        .eq('email', 'admin@solace.com')
        .select();
        
      if (err2) console.error("Error updating:", err2);
      else console.log("Successfully updated to Admin! Data:", updated);
    } else {
      console.log("User is already an admin!");
    }
  } else {
    console.log("No profile row found for admin@solace.com. It seems they haven't signed up properly or the DB trigger missed them.");
  }
}

checkAndFixAdmin();
