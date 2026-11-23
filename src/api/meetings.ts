import { supabase } from './supabase'
import type { User } from '@supabase/supabase-js'

export async function listMeetings(classId: string): Promise<Meeting[]>  {
  const { data, error } = await supabase
    .from('meetings').select().eq('class_id', classId)
  if (error) console.error(error)
  return (data ??[]) as Meeting[]
}

export async function listAllMeetings(): Promise<Meeting[]>  {
  const { data, error } = await supabase
    .from('meetings').select()
  if (error) console.error(error)
  return (data ??[]) as Meeting[]
}

export async function addMeeting(user: User,
  classId: string, meetingKind: string, whatDays: number[], start: string, end: string, location?: string | null) {
  const { error } = await supabase
    .from('meetings')
    .insert(
      { user_id: user.id, class_id: classId, kind: meetingKind, weekdays: whatDays, start_time: start, end_time: end, location: location || null},
    )
  return error
}

export async function deleteMeeting(meetingId: string) {
  const { error } = await supabase
    .from('meetings')
    .delete().eq('id', meetingId)
  return error
}

export async function updateMeeting(meetingId: string, changes: Partial<Omit<Meeting, 'id' | 'class_id' | 'user_id'>>){
  const { error } = await supabase
  .from('meetings')
  .update(changes).eq('id', meetingId)
  return error
}

export type Meeting = {
  id: string
  kind: string
  //sunday is 0 through saturday is 6
  weekdays: number[]
  start_time: string
  end_time: string
  location: string | null
  class_id: string
  user_id: string
}
