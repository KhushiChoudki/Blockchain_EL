import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://rpkgofkdundnjgexlqyy.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJwa2dvZmtkdW5kbmpnZXhscXl5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg0OTc1ODQsImV4cCI6MjA4NDA3MzU4NH0.IqeWwgLPPxxZX1Dy2HFfGHQzn3aXixFpsKkzxDNUmR4'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
