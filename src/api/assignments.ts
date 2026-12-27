import { supabase } from './supabase'
import type { User } from '@supabase/supabase-js'

export async function listAssignments(classId: string): Promise<Assignment[]>  {
  const { data, error } = await supabase
    .from('assignments').select().eq('class_id', classId)
  if (error) console.error(error)
  return (data ??[]) as Assignment[]
}

export async function listAllAssignments(): Promise<Assignment[]>  {
  const { data, error } = await supabase
    .from('assignments').select().order('due_at')
  if (error) console.error(error)
  return (data ??[]) as Assignment[]
}
  
export async function addAssignment(class_id: string, title: string, due_at: string | null, 
    est_hours: number | null, source: string | null, external_uid: string | null, user: User,
    type: string | null, start_after: string |null
) {
  const { error } = await supabase
    .from('assignments')
    .insert(
      { user_id: user.id, class_id: class_id, title: title, due_at: due_at, 
        est_hours: est_hours, source: source, external_uid: external_uid || null,
    type: type || null, start_after: start_after || null},
    )
  return error
}

export async function deleteAssignment(assignmentId: string) {
  const { error } = await supabase
    .from('assignments')
    .delete().eq('id', assignmentId)
  return error
}

export async function updateAssignment(assignmentId: string, changes: Partial<Omit<Assignment, 'id' | 'user_id'>>){
  const { error } = await supabase
  .from('assignments')
  .update(changes).eq('id', assignmentId)
  return error
}

export type Assignment = {
  id: string
  class_id: string | null
  title: string
  due_at: string | null
  est_hours: number | null
  source: string | null
  external_uid: string | null
  user_id: string
  type: string | null
  start_after: string | null
}
