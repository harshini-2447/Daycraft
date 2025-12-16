import React, { useEffect, useState } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { auth, db } from './firebase'
import Login from './components/Login'
import Dashboard from './components/Dashboard'

export default function App() {
    const [user, setUser] = useState(null)

    useEffect(() => {
        const unsub = onAuthStateChanged(auth, async (u) => {
            if (u) {
                // Check if user document exists, if not create it
                const userRef = doc(db, 'users', u.uid)
                const userSnap = await getDoc(userRef)

                if (!userSnap.exists()) {
                    // Create user document for existing auth users
                    await setDoc(userRef, {
                        name: u.displayName || '',
                        email: u.email || '',
                        createdAt: new Date().toISOString(),
                        lifestyle: '',
                        about: ''
                    })
                    console.log('Created user document in Firestore')
                }
            }
            setUser(u)
        })
        return () => unsub()
    }, [])

    if (!user) return <Login />

    return (
        <div className="app crt crt-theme">
            <header className="app-header">
                <h1 className="crt-text">DayCraft Portal</h1>
                <div className="header-actions">
                    <span className="crt-text-amber">{user.displayName || user.email}</span>
                    <button onClick={() => signOut(auth)}>Logout</button>
                </div>
            </header>
            <main>
                <Dashboard user={user} />
            </main>
        </div>
    )
}

