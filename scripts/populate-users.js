import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();
// Use service role key for populate script (bypasses RLS)
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_KEY;
if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_KEY in environment variables');
}
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
        autoRefreshToken: false,
        persistSession: false
    }
});
const users = [
    { email: 'rogier@ahooha.com', wallet: '0xe138c3E259015bFb8493347773704f7DF97A381d' },
    { email: 'albator5151@yahoo.fr', wallet: '0xfBB335CE9E30352541B28568e968538f2BC3168D' },
    { email: 'mario211106@gmail.com', wallet: '0xe4ef26F355b71ef0bd634912a12FC973c3B97Af3' },
    { email: 'karlderdaywalker@web.de', wallet: '0xc405e8d1797B373d0b09c90CFfb7AD723dbE0574' },
    { email: 'mikebog93@icloud.com', wallet: '0xAD3F3c56B0eA9624a27fA1e3E0Dd9e3d7fEcf377' },
    { email: 'gerhard.werner@goldmail.de', wallet: '0x7b27286F384Cd6a5f0173D95bcb84725a20D27ca' },
    { email: 'alex-le-bras@wanadoo.fr', wallet: '0x2483cF53b04021f1a3A3569bCEF1aDc4C75237fF' },
    { email: 'thibault.marino1012@gmail.com', wallet: '0x838f11B16625740efF65Dbe6d010a36cB3618E13' },
    { email: 'lukipuchu@gmail.com', wallet: '0xf8e8CF6d5c860ba0430Bfcf52D589B9eAdC210eb' },
    { email: 'wjdgorjf1234@naver.com', wallet: '0xC3546d87DC92B052863F8A47D769671427F4bA26' },
    { email: 'biagio83.russo@gmail.com', wallet: '0xa5741f9603570F4fA2857edA0e9AAaa11Aa79f6F' },
    { email: 'vdespont1979@gmail.com', wallet: '0x5A1173A4a46d41a3095f688B8424574D343EEcc5' },
    { email: 'termoprogetti@gmail.com', wallet: '0x49b010D84cDcdd34d1F3DC185d9a8b5134Ab79b1' },
    { email: 'deeakpan@gmail.com', wallet: '0x042943aefd5bfe42936b9fb575f5e1eeddff1666' },
];
async function populateUsers() {
    console.log('🚀 Starting to populate users table...\n');
    let successCount = 0;
    let errorCount = 0;
    for (const user of users) {
        try {
            // Check if user already exists
            const { data: existingUser } = await supabase
                .from('users')
                .select('email')
                .eq('email', user.email.toLowerCase().trim())
                .single();
            if (existingUser) {
                console.log(`⚠️  User ${user.email} already exists, skipping...`);
                continue;
            }
            // Insert user
            const { error } = await supabase
                .from('users')
                .insert({
                email: user.email.toLowerCase().trim(),
                wallet: user.wallet.trim(),
                joined: false,
            });
            if (error) {
                console.error(`❌ Error inserting ${user.email}:`, error.message);
                errorCount++;
            }
            else {
                console.log(`✅ Inserted: ${user.email}`);
                successCount++;
            }
        }
        catch (error) {
            console.error(`❌ Unexpected error for ${user.email}:`, error);
            errorCount++;
        }
    }
    console.log(`\n📊 Summary:`);
    console.log(`   ✅ Successfully inserted: ${successCount}`);
    console.log(`   ❌ Errors: ${errorCount}`);
    console.log(`   📝 Total processed: ${users.length}`);
}
populateUsers()
    .then(() => {
    console.log('\n✨ Done!');
    process.exit(0);
})
    .catch((error) => {
    console.error('\n💥 Fatal error:', error);
    process.exit(1);
});
//# sourceMappingURL=populate-users.js.map