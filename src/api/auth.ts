import { supabase } from './supabase'
import type { Session } from '@supabase/supabase-js'

export async function signInWithGoogle() {
    const { error } = await supabase.auth.signInWithOAuth({provider: 'google'})
    if (error) console.error(error)
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) console.error(error)
}

export async function getSession(){
    const {data} = await supabase.auth.getSession()
    return data.session
}

export function onSessionChange(callback: (session: Session | null) => void) {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session)
  })
  return () => data.subscription.unsubscribe()
}
