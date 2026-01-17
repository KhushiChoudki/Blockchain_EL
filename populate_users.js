
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://rpkgofkdundnjgexlqyy.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJwa2dvZmtkdW5kbmpnZXhscXl5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg0OTc1ODQsImV4cCI6MjA4NDA3MzU4NH0.IqeWwgLPPxxZX1Dy2HFfGHQzn3aXixFpsKkzxDNUmR4';
const supabase = createClient(supabaseUrl, supabaseKey);

const users = [
    { email: 'superadmin_v3@yogyata.com', password: 'SuperAdmin123!', role: 'superadmin', approved: true },
    { email: 'admin_req_1@yogyata.com', password: 'Admin123!', role: 'admin', approved: false },
    { email: 'admin_req_2@yogyata.com', password: 'Admin123!', role: 'admin', approved: false },
    { email: 'admin_req_3@yogyata.com', password: 'Admin123!', role: 'admin', approved: false },
    { email: 'admin_req_4@yogyata.com', password: 'Admin123!', role: 'admin', approved: false },
    { email: 'admin_req_5@yogyata.com', password: 'Admin123!', role: 'admin', approved: false },
    { email: 'admin_req_6@yogyata.com', password: 'Admin123!', role: 'admin', approved: false },
];

async function seedUsers() {
    console.log('Seeding users...');

    for (const user of users) {
        // Sign up logic
        console.log(`Creating ${user.email}...`);

        // Note: Client-side signup will log us in. We should sign out after each.
        const { data, error } = await supabase.auth.signUp({
            email: user.email,
            password: user.password,
            options: {
                data: {
                    role: user.role,
                    approved: user.approved
                }
            }
        });

        if (error) {
            console.error(`Failed to create ${user.email}:`, error.message);
        } else {
            console.log(`Success: ${user.email} (ID: ${data.user?.id})`);

            // Immediately sign out to clear session for next user
            await supabase.auth.signOut();
        }
    }
}

seedUsers();
