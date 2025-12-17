from flask import Flask, render_template, request, redirect, url_for, session, flash
from functools import wraps
from datetime import datetime
import os

app = Flask(__name__)
app.secret_key = os.urandom(24)

# In-memory storage with more detailed structure
# USERS = {
#     'email@example.com': {
#         'name': 'Name',
#         'password': 'pass',
#         'tasks': [{'id': 1, 'text': 'Task 1', 'completed': False, 'created_at': datetime, 'completed_at': None}],
#         'notes': [{'text': 'Note 1', 'timestamp': datetime}],
#         'priorities': ['P1', 'P2', 'P3'],
#         'reminders': ['R1', 'R2'],
#         'focus_notes': 'Focus on...',
#         'joined_at': datetime
#     }
# }
USERS = {}

def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_email' not in session:
            return redirect(url_for('login'))
        return f(*args, **kwargs)
    return decorated_function

def get_current_user():
    if 'user_email' in session:
        return USERS.get(session['user_email'])
    return None

@app.route('/')
def index():
    if 'user_email' in session:
        return redirect(url_for('dashboard'))
    return redirect(url_for('login'))

@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        email = request.form['email']
        password = request.form['password']
        user = USERS.get(email)
        if user and user['password'] == password:
            session['user_email'] = email
            # flash('Welcome back!', 'success')
            return redirect(url_for('dashboard'))
        flash('Invalid email or password', 'error')
    return render_template('login.html')

@app.route('/register', methods=['GET', 'POST'])
def register():
    if request.method == 'POST':
        name = request.form['name']
        email = request.form['email']
        password = request.form['password']
        
        if email in USERS:
            flash('Email already registered', 'error')
        else:
            USERS[email] = {
                'name': name,
                'password': password,
                'tasks': [],
                'notes': [],
                'priorities': ['', '', ''],
                'reminders': [],
                'focus_notes': '',
                'joined_at': datetime.now()
            }
            session['user_email'] = email
            flash('Account created successfully!', 'success')
            return redirect(url_for('dashboard'))
    return render_template('register.html')

@app.route('/logout')
def logout():
    session.pop('user_email', None)
    return redirect(url_for('login'))

@app.route('/dashboard')
@login_required
def dashboard():
    user = get_current_user()
    today = datetime.now().strftime('%A, %d %B %Y')
    
    # Quick Stats
    total_tasks = len(user['tasks'])
    completed_tasks = sum(1 for t in user['tasks'] if t['completed'])
    task_progress = int((completed_tasks / total_tasks * 100) if total_tasks > 0 else 0)
    
    return render_template('dashboard.html', 
                         user=user, 
                         today=today, 
                         task_progress=task_progress,
                         active_page='dashboard')

@app.route('/plan', methods=['GET', 'POST'])
@login_required
def plan():
    user = get_current_user()
    if request.method == 'POST':
        user['priorities'] = [
            request.form.get('priority1', ''),
            request.form.get('priority2', ''),
            request.form.get('priority3', '')
        ]
        user['focus_notes'] = request.form.get('focus_notes', '')
        
        # Simple reminders handling (comma separated for now or just text lines)
        reminders_text = request.form.get('reminders', '')
        user['reminders'] = [r.strip() for r in reminders_text.split('\n') if r.strip()]
        
        flash('Daily plan updated!', 'success')
        return redirect(url_for('plan'))
    
    return render_template('plan.html', user=user, active_page='plan')

@app.route('/tasks', methods=['GET', 'POST'])
@login_required
def tasks():
    user = get_current_user()
    if request.method == 'POST':
        if 'add_task' in request.form:
            task_text = request.form.get('task_text')
            if task_text:
                user['tasks'].append({
                    'id': len(user['tasks']) + 1 + int(datetime.now().timestamp()), # Unique-ish ID
                    'text': task_text,
                    'completed': False,
                    'created_at': datetime.now(),
                    'completed_at': None
                })
        elif 'delete_task' in request.form:
            task_id = int(request.form.get('task_id'))
            user['tasks'] = [t for t in user['tasks'] if t['id'] != task_id]
        elif 'toggle_task' in request.form:
            task_id = int(request.form.get('task_id'))
            for t in user['tasks']:
                if t['id'] == task_id:
                    t['completed'] = not t['completed']
                    t['completed_at'] = datetime.now() if t['completed'] else None
                    break
        return redirect(url_for('tasks'))
        
    return render_template('tasks.html', user=user, active_page='tasks')

@app.route('/notes', methods=['GET', 'POST'])
@login_required
def notes():
    user = get_current_user()
    if request.method == 'POST':
        note_text = request.form.get('note_text')
        if note_text:
            user['notes'].append({
                'text': note_text,
                'timestamp': datetime.now()
            })
            flash('Note added.', 'success')
        return redirect(url_for('notes'))
        
    return render_template('notes.html', user=user, active_page='notes')

@app.route('/progress')
@login_required
def progress():
    user = get_current_user()
    
    total_tasks = len(user['tasks'])
    completed_tasks = sum(1 for t in user['tasks'] if t['completed'])
    task_percentage = int((completed_tasks / total_tasks * 100) if total_tasks > 0 else 0)
    
    # Simple "Focus Level" calculation
    notes_count = len(user['notes'])
    priorities_filled = sum(1 for p in user['priorities'] if p)
    focus_level = min(100, (priorities_filled * 20) + (completed_tasks * 10) + (notes_count * 5))
    
    if task_percentage >= 80:
        day_status = "Productive"
        status_color = "success"
    elif task_percentage >= 50:
        day_status = "Balanced"
        status_color = "warning"
    else:
        day_status = "Just Starting"
        status_color = "secondary"
        
    return render_template('progress.html', 
                         user=user,
                         task_percentage=task_percentage,
                         focus_level=focus_level,
                         day_status=day_status,
                         status_color=status_color,
                         priorities_filled=priorities_filled,
                         active_page='progress')

@app.route('/ai', methods=['GET', 'POST'])
@login_required
def ai_coach():
    user = get_current_user()
    
    # Initialize chats if not present (migration for existing memory)
    if 'ai_chats' not in user:
        user['ai_chats'] = []
        
    if request.method == 'POST':
        user_msg = request.form.get('message')
        if user_msg:
            # Add User Message
            user['ai_chats'].append({'sender': 'user', 'text': user_msg, 'time': datetime.now()})
            
            # Generate "AI" Response (Rule-based for now, simulates AI)
            # 1. Analyze Context
            total = len(user['tasks'])
            completed = sum(1 for t in user['tasks'] if t['completed'])
            pct = (completed / total * 100) if total > 0 else 0
            
            response = ""
            
            if "plan" in user_msg.lower():
                response = f"I see you have {len(user['priorities'])} priorities set. Focus on '{user['priorities'][0]}' first!"
            elif "stuck" in user_msg.lower():
                response = "Take a deep breath. Break the current task into 5-minute chunks. You can do this!"
            elif "progress" in user_msg.lower():
                if pct > 80:
                    response = "You are crushing it! " + str(pct) + "% completed. Maybe take a break?"
                else:
                    response = "You're at " + str(pct) + "%. Let's try to finish one more task before lunch."
            else:
                import random
                tips = [
                    "Remember to hydrate while you work!",
                    "The Pomodoro technique might help: 25 mins focus, 5 mins break.",
                    "Review your top priority. Is it moving forward?",
                    "Consistency is key. Small steps add up."
                ]
                response = random.choice(tips)
                
            # Add Bot Response
            user['ai_chats'].append({'sender': 'bot', 'text': response, 'time': datetime.now()})
            
        return redirect(url_for('ai_coach'))
        
    return render_template('ai.html', user=user, active_page='ai')

@app.route('/profile')
@login_required
def profile():
    user = get_current_user()
    return render_template('profile.html', user=user, active_page='profile')

if __name__ == '__main__':
    app.run(debug=True, port=5000)
