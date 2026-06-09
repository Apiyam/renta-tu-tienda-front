import { createClient } from '@supabase/supabase-js'
import { getPublicEnv } from './env'

const { supabaseUrl, supabaseAnonKey } = getPublicEnv()

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export function assertSupabaseConfigured() {
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      'Configura NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY en tu archivo .env',
    )
  }
}
