import { useState, useEffect } from 'react'
import type { Session } from '@supabase/supabase-js'
import { signInWithGoogle, signOut, getSession, onSessionChange } from './api/auth'
import { createProfileIfMissing } from './api/profiles'
import { listClasses, addClass, type Class } from './api/classes'

function App() {
  const[session, setSession] = useState<Session | null>(null)
  const [classes, setClasses] = useState<Class[]>([])
  const [classCode, setClassCode] = useState<string>('')
  const [className, setClassName] = useState<string>('')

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
            {c.code}: {c.name}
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