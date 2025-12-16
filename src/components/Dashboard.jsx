import React from 'react'
import PlanMyDay from './PlanMyDay'
import TodayTasks from './TodayTasks'
import DailyNotes from './DailyNotes'
import DayProgress from './DayProgress'
import Profile from './Profile'

export default function Dashboard({ user }) {
    const today = new Date().toLocaleDateString()

    return (
        <div className="dashboard">
            <div className="greeting">
                <h2 className="crt-text">Today's Craft</h2>
                <p className="crt-text-amber">Hello, {user.displayName || user.email.split('@')[0]} — {today}</p>
            </div>

            <div className="cards">
                <div className="card"><PlanMyDay user={user} /></div>
                <div className="card"><TodayTasks user={user} /></div>
                <div className="card"><DailyNotes user={user} /></div>
                <div className="card"><DayProgress user={user} /></div>
            </div>

            <div className="profile-section"><Profile user={user} /></div>
        </div>
    )
}
