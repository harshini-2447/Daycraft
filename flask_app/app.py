from flask import Flask, render_template, request, redirect, url_for, session, flash
from functools import wraps
from datetime import datetime

app = Flask(__name__)
app.secret_key = 'daycraft_secret_key'  # In production, use a secure random key

# In-memory storage
# Structure: { email: { 'name': 'Harsh', 'password': 'pass', 'tasks': [], 'notes': [], 'priorities': [] } }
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
        email = session['user_email']
        return USERS.get(email)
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
            flash('Logged in successfully!', 'success')
            return redirect(url_for('dashboard'))
        flash('Invalid credentials', 'error')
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
                'priorities': [],
                'joined_at': datetime.now()
            }
            session['user_email'] = email
            flash('Registration successful!', 'success')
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
    
    # Calculate stats
    total_tasks = len(user['tasks'])
    completed_tasks = sum(1 for t in user['tasks'] if t['completed'])
    progress = int((completed_tasks / total_tasks * 100) if total_tasks > 0 else 0)
    
    return render_template('dashboard.html', user=user, today=today, progress=progress)

@app.route('/tasks', methods=['GET', 'POST'])
@login_required
def tasks():
    user = get_current_user()
    if request.method == 'POST':
        if 'add_task' in request.form:
            task_text = request.form['task_text']
            user['tasks'].append({
                'id': len(user['tasks']) + 1,
                'text': task_text,
                'completed': False,
                'timestamp': datetime.now()
            })
        elif 'delete_task' in request.form:
            task_id = int(request.form['task_id'])
            user['tasks'] = [t for t in user['tasks'] if t['id'] != task_id]
        elif 'toggle_task' in request.form:
            task_id = int(request.form['task_id'])
            for t in user['tasks']:
                if t['id'] == task_id:
                    t['completed'] = not t['completed']
                    break
        return redirect(url_for('tasks'))
    return render_template('tasks.html', user=user)

@app.route('/notes', methods=['GET', 'POST'])
@login_required
def notes():
    user = get_current_user()
    if request.method == 'POST':
        note_text = request.form['note_text']
        user['notes'].append({
            'text': note_text,
            'timestamp': datetime.now()
        })
        return redirect(url_for('notes'))
    return render_template('notes.html', user=user)

@app.route('/plan', methods=['GET', 'POST'])
@login_required
def plan():
    user = get_current_user()
    if request.method == 'POST':
        # Simple implementation: Overwrite priorities
        p1 = request.form.get('priority1')
        p2 = request.form.get('priority2')
        p3 = request.form.get('priority3')
        user['priorities'] = [p for p in [p1, p2, p3] if p]
        flash('Priorities updated!', 'success')
        return redirect(url_for('plan'))
    return render_template('plan.html', user=user)

@app.route('/profile')
@login_required
def profile():
    user = get_current_user()
    return render_template('profile.html', user=user)

@app.route('/progress')
@login_required
def progress():
    user = get_current_user()
    
    # Calculate detailed stats
    total_tasks = len(user['tasks'])
    completed_tasks = sum(1 for t in user['tasks'] if t['completed'])
    task_percentage = int((completed_tasks / total_tasks * 100) if total_tasks > 0 else 0)
    
    notes_count = len(user['notes'])
    priorities_count = len(user['priorities'])
    
    # Determine Day Status
    if task_percentage >= 80:
        day_status = "Excellent"
        status_color = "success"
    elif task_percentage >= 50:
        day_status = "Good"
        status_color = "info"
    else:
        day_status = "Needs Focus"
        status_color = "warning"
        
    return render_template('progress.html', 
                         user=user, 
                         task_percentage=task_percentage,
                         notes_count=notes_count,
                         priorities_count=priorities_count,
                         day_status=day_status,
                         status_color=status_color)

if __name__ == '__main__':
    app.run(debug=True, port=5000)
