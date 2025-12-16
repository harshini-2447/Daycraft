import React, { useEffect, useState } from 'react'
import { doc, setDoc, getDoc } from 'firebase/firestore'
import { db } from '../firebase'

export default function Profile({ user }) {
    const [profile, setProfile] = useState({
        name: user.displayName || '',
        lifestyle: '',
        about: ''
    })

    useEffect(() => {
        const load = async () => {
            const ref = doc(db, 'users', user.uid)
            const snap = await getDoc(ref)
            if (snap.exists()) setProfile(snap.data())
        }
        load()
    }, [user])

    async function save() {
        await setDoc(doc(db, 'users', user.uid), profile, { merge: true })
        alert('Profile saved')
    }

    return (
        <div>
            <h3 className="crt-text">My Profile</h3>
            <input
                value={profile.name}
                onChange={e => setProfile({ ...profile, name: e.target.value })}
                placeholder="Name"
            />
            <input
                value={profile.lifestyle}
                onChange={e => setProfile({ ...profile, lifestyle: e.target.value })}
                placeholder="Lifestyle preference"
            />
            <textarea
                value={profile.about}
                onChange={e => setProfile({ ...profile, about: e.target.value })}
                placeholder="About me"
            />
            <button onClick={save}>Save Profile</button>
        </div>
    )
}
