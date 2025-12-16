import React, { useEffect, useState } from 'react'
import { doc, setDoc, getDoc } from 'firebase/firestore'
import { db } from '../firebase'

function dayId() {
    return new Date().toISOString().slice(0, 10)
}

export default function PlanMyDay({ user }) {
    const [top, setTop] = useState(['', '', ''])
    const [focusNote, setFocusNote] = useState('')
    const [reminder, setReminder] = useState('')

    useEffect(() => {
        const load = async () => {
            const ref = doc(db, 'users', user.uid, 'days', dayId())
            const snap = await getDoc(ref)
            if (snap.exists()) {
                const data = snap.data()
                if (data.top) setTop(data.top)
                if (data.focusNote) setFocusNote(data.focusNote)
                if (data.reminder) setReminder(data.reminder)
            }
        }
        load()
    }, [user])

    async function save() {
        const ref = doc(db, 'users', user.uid, 'days', dayId())
        await setDoc(ref, { top, focusNote, reminder }, { merge: true })
        alert('Saved')
    }

    return (
        <div>
            <h3 className="crt-text">Plan My Day</h3>
            <p>Set your top 3 priorities</p>
            {top.map((t, i) => (
                <input
                    key={i}
                    value={t}
                    onChange={e => { const c = [...top]; c[i] = e.target.value; setTop(c) }}
                    placeholder={`Priority ${i + 1}`}
                />
            ))}
            <textarea
                value={focusNote}
                onChange={e => setFocusNote(e.target.value)}
                placeholder="Focus note"
            />
            <input
                value={reminder}
                onChange={e => setReminder(e.target.value)}
                placeholder="Reminder (e.g., 3pm)"
            />
            <button onClick={save}>Save Plan</button>
        </div>
    )
}
