import { useState, useEffect } from 'react'
import type { Session } from '@supabase/supabase-js'
import { signInWithGoogle, signOut, getSession, onSessionChange } from './api/auth'
import { createProfileIfMissing } from './api/profiles'
import { listClasses, addClass, type Class, deleteClass, updateClass } from './api/classes'
import { listAllMeetings, addMeeting, deleteMeeting, type Meeting, updateMeeting } from './api/meetings'
import { listAllAssignments, addAssignment, deleteAssignment, type Assignment, updateAssignment } from './api/assignments'

const DAY_NAMES = ['Sun', 'Mon', 'Tues', 'Weds', 'Thurs', 'Fri', 'Sat']
function formatTime(t: string) {
  const [h, m] = t.split(':')
  const hour = Number(h)
  const suffix = hour >= 12 ? 'PM' : 'AM'
  const hour12 = hour % 12 === 0 ? 12 : hour % 12
  return `${hour12}:${m} ${suffix}`
}

function App() {
  const[session, setSession] = useState<Session | null>(null)
  const [classes, setClasses] = useState<Class[]>([])
  const [classCode, setClassCode] = useState<string>('')
  const [className, setClassName] = useState<string>('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editCode, setEditCode] = useState('')
  const [editName, setEditName] = useState('')
  const [editColor, setEditColor] = useState('')
  const [editFirstDay, setEditFirstDay] = useState('')
  const [editLastDay, setEditLastDay] = useState('')
  const [meetings, setMeetings] = useState<Meeting[]>([])
  const [addingMeetingFor, setAddingMeetingFor] = useState<string | null>(null)
  const [newKind, setNewKind] = useState('')
  const [newDays, setNewDays] = useState<number[]>([])
  const [newStart, setNewStart] = useState('')
  const [newEnd, setNewEnd] = useState('')
  const [newLocation, setNewLocation] = useState('')
  const [editingMeetingId, setEditingMeetingId] = useState<string | null>(null)
  const [editKind, setEditKind] = useState('')
  const [editDays, setEditDays] = useState<number[]>([])
  const [editStart, setEditStart] = useState('')
  const [editEnd, setEditEnd] = useState('')
  const [editLocation, setEditLocation] = useState('')
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [newTitle, setNewTitle] = useState('')
  const [newClassId, setNewClassId] = useState('')
  const [newDue, setNewDue] = useState('')
  const [newHours, setNewHours] = useState('')
  const [newType, setNewType] = useState('')

  useEffect(() => {
    getSession().then(setSession)
    const unsubscribe = onSessionChange(setSession)
    return unsubscribe
  }, [])

  useEffect(() => {
    if(session){
      createProfileIfMissing(session.user)
      listClasses().then(setClasses)
      listAllMeetings().then(setMeetings)
      listAllAssignments().then(setAssignments)
    }
  }, [session])

  if(!session){
    return <button onClick={signInWithGoogle}>Sign in with Google</button>
  }
    
  function resetNewMeeting() {
    setAddingMeetingFor(null)
    setNewKind('')
    setNewDays([])
    setNewStart('')
    setNewEnd('')
    setNewLocation('')
  }

  function resetNewAssignment() {
    setNewTitle('')
    setNewClassId('')
    setNewDue('')
    setNewHours('')
    setNewType('')
  }

    async function handleDeleteClass(c: Class) {
      if (!window.confirm(`Delete ${c.code}?`)) return
      const error = await deleteClass(c.id)
      if(error){
        console.log(error)
      } else{
        listClasses().then(setClasses)
      }
    }

  function startEditingClass(c: Class) {
    setEditingId(c.id)
    setEditCode(c.code)
    setEditName(c.name)
    setEditColor(c.color ?? '')
    setEditFirstDay(c.first_day ?? '')
    setEditLastDay(c.last_day ?? '')
  }

  function startEditingMeeting(m: Meeting) {
    setEditingMeetingId(m.id)
    setEditKind(m.kind)
    setEditDays(m.weekdays)
    setEditStart(m.start_time.slice(0, 5))
    setEditEnd(m.end_time.slice(0, 5))
    setEditLocation(m.location ?? '')   // could be null
  }

  async function handleSaveClass(c: Class) {
    if (!editCode || !editName) return

    const error = await updateClass(c.id, {
      code: editCode,
      name: editName,
      color: editColor || null,
      first_day: editFirstDay || null,
      last_day: editLastDay || null,
    })

    if(error){
      console.log(error)
    }else{
      setEditingId(null)
      listClasses().then(setClasses)
    }
  }

  async function handleDeleteMeeting(m: Meeting) {
    if (!window.confirm(`Delete this ${m.kind}?`)) return
    const error = await deleteMeeting(m.id)
    if (error) {
      console.log(error)
    } else {
      listAllMeetings().then(setMeetings)
    }
  }

  async function handleDeleteAssignment(a: Assignment) {
    if (!window.confirm(`Delete ${a.title}?`)) return
    const error = await deleteAssignment(a.id)
    if (error) {
      console.log(error)
    } else {
      listAllAssignments().then(setAssignments)
    }
  }

  const handleAddMeeting = async(classId: string) => {
    if (!newKind || newDays.length === 0 || !newStart || !newEnd) return
    if (newStart >= newEnd) return
    const error = await addMeeting(session.user, classId, newKind, newDays, newStart, newEnd, newLocation)
    if (error) {
      console.log(error)
    } else {
      resetNewMeeting()
      listAllMeetings().then(setMeetings)
    }
  }

  const handleAddAssignment = async() => {
    if (!newTitle || !newClassId) return
    const dueAt = newDue ? new Date(newDue).toISOString() : null
    const hours = newHours ? Number(newHours) : null

    const error = await addAssignment(newClassId, newTitle, dueAt, hours, null, null, session.user, newType || null, null)

    if(error){
      console.log(error)
    } else{
      resetNewAssignment() 
      listAllAssignments().then(setAssignments)
    }
  }


  async function handleSaveMeeting(m:Meeting){
    if(!editKind || editDays.length === 0 || !editStart || !editEnd){
      return;
    }
    if(editStart >= editEnd){
      return;
    }
    const error = await updateMeeting(m.id, {
      kind: editKind,
      weekdays: editDays,
      start_time: editStart,
      end_time: editEnd,
      location: editLocation || null,
    })

    if(error){
      console.log(error)
    }else{
      setEditingMeetingId(null)
      listAllMeetings().then(setMeetings)
    }
  }

  const handleAddClass = async() => {
    if (!classCode || !className){
      return;
    }

    const error = await addClass(session.user, classCode, className)

    if(error){
      console.log(error)
    } else{
      setClassCode('')
      setClassName('')
      listClasses().then(setClasses)
    }
  }

  return (
    <div>
      <p>Hi, {session.user.user_metadata.full_name}</p>
      <input placeholder= "Code (e.g. EECS281)" value={classCode} onChange={(e) => setClassCode(e.target.value)} />
      <input placeholder = "Name (e.g. Data Structures & Algs)" value={className} onChange={(e) => setClassName(e.target.value)} />
      <button onClick={signOut}>Sign out</button>
      <ul>
        {classes.map((c) =>(
          <li key={c.id}>
            {editingId === c.id ? (
              <>
                <input value={editCode} onChange={(e) => setEditCode(e.target.value)} />
                <input value={editName} onChange={(e) => setEditName(e.target.value)} />
                <input type="color" value={editColor || '#cccccc'} onChange={(e) => setEditColor(e.target.value)} />
                <input type="date" value={editFirstDay} onChange={(e) => setEditFirstDay(e.target.value)} />
                <input type="date" value={editLastDay} onChange={(e) => setEditLastDay(e.target.value)} />
                <button onClick={() => handleSaveClass(c)}>Save</button>
                <button onClick={() => setEditingId(null)}>Cancel</button>
              </>
              ) : (
              <>
            {c.code}: {c.name}
            <button onClick={() => handleDeleteClass(c)}>Delete Class</button>
            <button onClick={() => startEditingClass(c)}>Edit</button>
            <ul>
              {meetings.filter(m => m.class_id === c.id).map((m) => (
                <li key={m.id}>
                  {editingMeetingId === m.id ? (
                    <>
                    <input placeholder="Kind (Lecture, Lab...)" value={editKind} onChange={(e) => setEditKind(e.target.value)} />
                    {DAY_NAMES.map((name, i) => (
                      <label key={i}>
                        <input
                          type="checkbox"
                          checked={editDays.includes(i)}
                          onChange={() => setEditDays(
                            editDays.includes(i)
                              ? editDays.filter(d => d !== i)
                              : [...editDays, i].sort((a, b) => a - b)
                          )}
                        />
                        {name}
                      </label>
                    ))}
                    <input type="time" value={editStart} onChange={(e) => setEditStart(e.target.value)} />
                    <input type="time" value={editEnd} onChange={(e) => setEditEnd(e.target.value)} />
                    <input placeholder="Location (optional)" value={editLocation} onChange={(e) => setEditLocation(e.target.value)} />
                    <button onClick={() => handleSaveMeeting(m)}>Save</button>
                    <button onClick={() => setEditingMeetingId(null)}>Cancel</button>
                    </>
                  ): (
                    <>
                  {m.kind} · {m.weekdays.map(d => DAY_NAMES[d]).join('/')} · {formatTime(m.start_time)} - {formatTime(m.end_time)}
                  {m.location && ` · ${m.location}`}
                  <button onClick={() => handleDeleteMeeting(m)}>Delete</button>
                  <button onClick={() => startEditingMeeting(m)}>Edit</button>
                    </>
                  )}
                </li>
              ))}
            </ul>
            {addingMeetingFor === c.id ? (
            <>
              <input placeholder="Kind (Lecture, Lab...)" value={newKind} onChange={(e) => setNewKind(e.target.value)} />
              {DAY_NAMES.map((name, i) => (
                <label key={i}>
                  <input
                    type="checkbox"
                    checked={newDays.includes(i)}
                    onChange={() => setNewDays(
                      newDays.includes(i)
                        ? newDays.filter(d => d !== i)
                        : [...newDays, i].sort((a, b) => a - b)
                    )}
                  />
                  {name}
                </label>
              ))}
              <input type="time" value={newStart} onChange={(e) => setNewStart(e.target.value)} />
              <input type="time" value={newEnd} onChange={(e) => setNewEnd(e.target.value)} />
              <input placeholder="Location (optional)" value={newLocation} onChange={(e) => setNewLocation(e.target.value)} />
              <button onClick={() => handleAddMeeting(c.id)}>Save Meeting</button>
              <button onClick={resetNewMeeting}>Cancel</button>
            </>
          ) : (
            <button onClick={() => setAddingMeetingFor(c.id)}>Add Meeting</button>
          )}
                    </>
          )}
          </li>
        ))}
      </ul>
      <button onClick={handleAddClass}>Add Class</button>
      <h2>Assignments</h2>
      <select value={newClassId} onChange={(e) => setNewClassId(e.target.value)}>
      <option value="">Pick a class</option>
      {classes.map((c) => (
        <option key={c.id} value={c.id}>{c.code}</option>
      ))}
      </select>
      <input placeholder="Type (Homework, Exam...)" value={newType} onChange={(e) => setNewType(e.target.value)} />
      <input placeholder="Title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
      <input type="datetime-local" value={newDue} onChange={(e) => setNewDue(e.target.value)} />
      <input placeholder= "Hours estimated" type="number" step="0.5" value={newHours} onChange={(e) => setNewHours(e.target.value)} />
      <button onClick={() => handleAddAssignment()}>Add Assignment</button>
      <ul>
        {assignments.map((a) => (
          <li key={a.id}>
            {a.title} · {a.due_at ? new Date(a.due_at).toLocaleString() : 'No due date'}
            <button onClick={() => handleDeleteAssignment(a)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default App