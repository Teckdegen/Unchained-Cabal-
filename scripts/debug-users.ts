import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
// Prioritize service role key (secret key) - bypasses RLS
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_KEY in environment variables');
}

if (!process.env.SUPABASE_SERVICE_KEY && process.env.SUPABASE_KEY) {
  console.warn('⚠️  WARNING: Using SUPABASE_KEY (anon key) instead of SUPABASE_SERVICE_KEY (secret key)');
  console.warn('   This may be blocked by RLS policies. Use SUPABASE_SERVICE_KEY for full access.\n');
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function debugUsers() {
  console.log('🔍 Testing Supabase connection...\n');
  console.log('Supabase URL:', supabaseUrl);
  console.log('Service Key exists:', !!supabaseServiceKey);
  console.log('Service Key length:', supabaseServiceKey?.length || 0);
  console.log('');

  // Test connection by listing tables
  console.log('🔍 Fetching all users from database...\n');

  const { data, error, count } = await supabase
    .from('users')
    .select('*', { count: 'exact' })
    .order('email');

  console.log('Query result:');
  console.log('  - Error:', error);
  console.log('  - Data:', data);
  console.log('  - Count:', count);
  console.log('');

  if (error) {
    console.error('❌ Error fetching users:', error);
    console.error('Error code:', error.code);
    console.error('Error message:', error.message);
    console.error('Error details:', error.details);
    console.error('Error hint:', error.hint);
    return;
  }

  if (!data || data.length === 0) {
    console.log('⚠️  No users found in database');
    console.log('This could mean:');
    console.log('  1. The table is empty');
    console.log('  2. RLS policies are blocking access');
    console.log('  3. Wrong table name');
    console.log('  4. Wrong Supabase project');
    return;
  }

  console.log(`📊 Found ${data.length} users:\n`);
  
  data.forEach((user: any, index: number) => {
    console.log(`${index + 1}. Email: "${user.email}"`);
    console.log(`   Wallet: ${user.wallet}`);
    console.log(`   Joined: ${user.joined}`);
    console.log(`   Email length: ${user.email?.length}`);
    console.log(`   Email char codes: ${user.email?.split('').map((c: string) => c.charCodeAt(0)).join(', ')}`);
    console.log('');
  });

  // Test specific email lookup
  const testEmail = 'deeakpan@gmail.com';
  console.log(`\n🔍 Testing lookup for: "${testEmail}"`);
  console.log(`   Normalized: "${testEmail.toLowerCase().trim()}"`);
  
  const { data: foundUser, error: lookupError } = await supabase
    .from('users')
    .select('*')
    .ilike('email', testEmail.toLowerCase().trim())
    .single();

  if (lookupError) {
    console.log(`   ❌ Not found: ${lookupError.message}`);
  } else if (foundUser) {
    console.log(`   ✅ Found: ${foundUser.email}`);
  }
}

debugUsers()
  .then(() => {
    console.log('\n✨ Done!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n💥 Fatal error:', error);
    process.exit(1);
  });

