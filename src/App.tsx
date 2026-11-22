import { useState, useEffect } from 'react'
import type { Session } from '@supabase/supabase-js'
import { signInWithGoogle, signOut, getSession, onSessionChange } from './api/auth'
import { createProfileIfMissing } from './api/profiles'
import { listClasses, addClass, type Class, deleteClass, updateClass } from './api/classes'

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

  useEffect(() => {
    getSession().then(setSession)
    const unsubscribe = onSessionChange(setSession)
    return unsubscribe
  }, [])

  useEffect(() => {
    if(session){
      createProfileIfMissing(session.user)
      listClasses().then(setClasses)
    }
  }, [session])

  if(!session){
    return <button onClick={signInWithGoogle}>Sign in with Google</button>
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
                <button onClick={async() => {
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
                }}>Save</button>
                <button onClick={() => setEditingId(null)}>Cancel</button>
              </>
              ) : (
              <>
            {c.code}: {c.name}
            <button onClick={async() => {
              if (!window.confirm(`Delete ${c.code}?`)) return
              const error = await deleteClass(c.id)
              if(error){
                console.log(error)
              } else{
                listClasses().then(setClasses)
              }
            }}>Delete Class</button>
            <button onClick={async() => {
              setEditingId(c.id)
              setEditCode(c.code)
              setEditName(c.name)
              setEditColor(c.color ?? '')
              setEditFirstDay(c.first_day ?? '')
              setEditLastDay(c.last_day ?? '')
            }}>Edit</button>
                    </>
          )}
          </li>
        ))}
      </ul>
      <button onClick={async() => {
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
      }}>Add Class</button>
    </div>
  )
}

export default App