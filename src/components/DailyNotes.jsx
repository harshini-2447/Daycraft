import React, { useEffect, useState } from 'react'
import { doc, setDoc, getDoc } from 'firebase/firestore'
import { db } from '../firebase'

function dayId() {
    return new Date().toISOString().slice(0, 10)
}

export default function DailyNotes({ user }) {
    const [notes, setNotes] = useState({ feelings: '', challenges: '', goodOne: '' })

    useEffect(() => {
        const load = async () => {
            const ref = doc(db, 'users', user.uid, 'days', dayId())
            const snap = await getDoc(ref)
            if (snap.exists()) {
                const d = snap.data()
                setNotes({
                    feelings: d.feelings || '',
                    challenges: d.challenges || '',
                    goodOne: d.goodOne || ''
                })
            }
        }
        load()
    }, [user])

    async function save() {
        const ref = doc(db, 'users', user.uid, 'days', dayId())
        await setDoc(ref, notes, { merge: true })
        alert('Notes saved')
    }

    return (
        <div>
            <h3 className="crt-text">Daily Notes / Reflection</h3>
            <textarea
                placeholder="How are you feeling?"
                value={notes.feelings}
                onChange={e => setNotes({ ...notes, feelings: e.target.value })}
            />
            <textarea
                placeholder="Challenges"
                value={notes.challenges}
                onChange={e => setNotes({ ...notes, challenges: e.target.value })}
            />
            <input
                placeholder="One good thing today"
                value={notes.goodOne}
                onChange={e => setNotes({ ...notes, goodOne: e.target.value })}
            />
            <button onClick={save}>Save Reflection</button>
        </div>
    )
}
