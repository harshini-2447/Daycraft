import React, { useEffect, useState } from 'react'
import { collection, addDoc, query, onSnapshot, doc, updateDoc, deleteDoc } from 'firebase/firestore'
import { db } from '../firebase'

function dayId() {
    return new Date().toISOString().slice(0, 10)
}

export default function TodayTasks({ user }) {
    const [tasks, setTasks] = useState([])
    const [text, setText] = useState('')

    useEffect(() => {
        const q = query(collection(db, 'users', user.uid, 'days', dayId(), 'tasks'))
        const unsub = onSnapshot(q, snap => {
            const arr = []
            snap.forEach(d => arr.push({ id: d.id, ...d.data() }))
            setTasks(arr)
        })
        return () => unsub()
    }, [user])

    async function addTask() {
        if (!text) return
        await addDoc(collection(db, 'users', user.uid, 'days', dayId(), 'tasks'), { text, done: false })
        setText('')
    }

    async function toggle(t) {
        await updateDoc(doc(db, 'users', user.uid, 'days', dayId(), 'tasks', t.id), { done: !t.done })
    }

    async function remove(t) {
        await deleteDoc(doc(db, 'users', user.uid, 'days', dayId(), 'tasks', t.id))
    }

    return (
        <div>
            <h3 className="crt-text">Today Tasks</h3>
            <div className="task-input">
                <input
                    value={text}
                    onChange={e => setText(e.target.value)}
                    placeholder="Add a task"
                    onKeyDown={e => e.key === 'Enter' && addTask()}
                />
                <button onClick={addTask}>Add</button>
            </div>
            <ul className="tasks-list">
                {tasks.map(t => (
                    <li key={t.id} className={t.done ? 'done' : ''}>
                        <input type="checkbox" checked={t.done} onChange={() => toggle(t)} />
                        <span>{t.text}</span>
                        <button onClick={() => remove(t)}>Delete</button>
                    </li>
                ))}
            </ul>
        </div>
    )
}
