import { supabase } from './supabase'
import type { User } from '@supabase/supabase-js'

export async function listClasses(): Promise<Class[]>  {
  const { data, error } = await supabase
    .from('classes').select()
  if (error) console.error(error)
  return (data ??[]) as Class[]
}

export async function addClass(user: User, classCode: string, className: string) {
  const { error } = await supabase
    .from('classes')
    .insert(
      { code: classCode, name: className, user_id: user.id},
    )
  return error
}

export type Class = {
  id: string
  code: string
  name: string
  color: string | null
  first_day: string | null
  last_day: string | null
  user_id: string
}