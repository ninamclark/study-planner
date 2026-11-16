import { supabase } from './supabase'
import type { User } from '@supabase/supabase-js'

export async function createProfileIfMissing(user: User) {
  const { error } = await supabase
    .from('profiles')
    .upsert(
      { id: user.id, display_name: user.user_metadata.full_name, settings: {}},
      { onConflict: 'id', ignoreDuplicates: true }
    )
  if (error) console.error(error)
}