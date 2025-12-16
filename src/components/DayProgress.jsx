import React, { useEffect, useState } from 'react'
import { collection, query, onSnapshot } from 'firebase/firestore'
import { db } from '../firebase'

function dayId() {
    return new Date().toISOString().slice(0, 10)
}

export default function DayProgress({ user }) {
    const [progress, setProgress] = useState({ percent: 0, focus: 'medium', status: 'Neutral' })

    useEffect(() => {
        const q = query(collection(db, 'users', user.uid, 'days', dayId(), 'tasks'))
        const unsub = onSnapshot(q, snap => {
            const arr = []
            snap.forEach(d => arr.push(d.data()))
            const total = arr.length
            const done = arr.filter(x => x.done).length
            const percent = total ? Math.round((done / total) * 100) : 0
            setProgress(p => ({ ...p, percent }))
        })
        return () => unsub()
    }, [user])

    // Progress bar color based on completion
    const getBarColor = () => {
        if (progress.percent >= 80) return '#0f0'
        if (progress.percent >= 50) return '#ffb000'
        return '#ff4444'
    }

    return (
        <div>
            <h3 className="crt-text">Day Progress</h3>

            <div className="progress-bar" style={{
                background: '#222',
                borderRadius: '4px',
                height: '20px',
                marginBottom: '12px',
                border: '1px solid #0f0',
                overflow: 'hidden'
            }}>
                <div style={{
                    width: `${progress.percent}%`,
                    height: '100%',
                    background: getBarColor(),
                    boxShadow: `0 0 10px ${getBarColor()}`,
                    transition: 'width 0.3s ease'
                }} />
            </div>

            <p className="crt-text-amber">Tasks completed: {progress.percent}%</p>
            <p>Focus level: {progress.focus}</p>
            <p>Overall status: {progress.status}</p>
            <p style={{ fontSize: 12, color: '#666' }}>(Focus level/status can be set by user or inferred later)</p>
        </div>
    )
}
