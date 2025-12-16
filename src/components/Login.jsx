import React, { useState } from 'react'
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from 'firebase/auth'
import { doc, setDoc } from 'firebase/firestore'
import { auth, db } from '../firebase'

export default function Login() {
    const [mode, setMode] = useState('login')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [name, setName] = useState('')
    const [err, setErr] = useState(null)

    async function handleSubmit(e) {
        e.preventDefault()
        setErr(null)
        try {
            if (mode === 'login') {
                await signInWithEmailAndPassword(auth, email, password)
            } else {
                // Create user in Firebase Auth
                const cred = await createUserWithEmailAndPassword(auth, email, password)
                if (name) await updateProfile(cred.user, { displayName: name })

                // Create user document in Firestore
                await setDoc(doc(db, 'users', cred.user.uid), {
                    name: name || '',
                    email: email,
                    createdAt: new Date().toISOString(),
                    lifestyle: '',
                    about: ''
                })
            }
        } catch (e) {
            setErr(e.message)
        }
    }

    return (
        <div className="crt crt-theme crt-turn-on" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="auth-card">
                <h2 className="crt-text">{mode === 'login' ? 'Login' : 'Register'}</h2>
                <form onSubmit={handleSubmit}>
                    {mode === 'register' && (
                        <input
                            value={name}
                            onChange={e => setName(e.target.value)}
                            placeholder="Full name"
                        />
                    )}
                    <input
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        placeholder="Email"
                    />
                    <input
                        type="password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        placeholder="Password"
                    />
                    <button type="submit">{mode === 'login' ? 'Login' : 'Register'}</button>
                </form>
                {err && <p className="error">{err}</p>}
                <p>
                    <button onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
                        {mode === 'login' ? 'Create account' : 'Have account? Login'}
                    </button>
                </p>
            </div>
        </div>
    )
}
