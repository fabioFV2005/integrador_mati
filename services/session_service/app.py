import os
from flask import Flask, jsonify, request
from flask_cors import CORS
import sqlite3
import uuid
import time
import requests

service_dir = os.path.abspath(os.path.dirname(__file__))
db_path = os.path.join(service_dir, 'session_service.db')

app = Flask(__name__)
CORS(app)

# URLs de otros servicios
LESSON_SERVICE_URL = "http://localhost:5002"
USER_SERVICE_URL = "http://localhost:5001"

def init_db():
    conn = sqlite3.connect(db_path)
    c = conn.cursor()
    c.execute('''CREATE TABLE IF NOT EXISTS sessions
                 (id TEXT PRIMARY KEY, lesson_id TEXT, user_id INTEGER, started_at INTEGER, 
                  finished_at INTEGER, score INTEGER DEFAULT 0)''')
    c.execute('''CREATE TABLE IF NOT EXISTS attempts
                 (session_id TEXT, lesson_id TEXT, user_id INTEGER, step_index INTEGER, 
                  answer TEXT, correct INTEGER, attempts INTEGER, ts INTEGER)''')
    conn.commit()
    conn.close()

init_db()

def get_db():
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    return conn

def now_ms():
    return int(time.time() * 1000)

@app.route('/sessions', methods=['POST'])
def create_session():
    data = request.get_json()
    user_id = data.get('user_id')
    lesson_id = data.get('lesson_id')
    
    if not user_id or not lesson_id:
        return jsonify({"error": "User ID and Lesson ID required"}), 400
    
    db = get_db()
    # Reanudar o crear sesión
    ses = db.execute("SELECT * FROM sessions WHERE user_id=? AND lesson_id=? AND finished_at IS NULL", 
                    (user_id, lesson_id)).fetchone()
    
    if ses:
        session_id = ses["id"]
    else:
        session_id = uuid.uuid4().hex
        db.execute("INSERT INTO sessions (id, lesson_id, user_id, started_at) VALUES (?,?,?,?)", 
                  (session_id, lesson_id, user_id, now_ms()))
        db.commit()
    
    db.close()
    return jsonify({"session_id": session_id}), 201

@app.route('/sessions/<session_id>/prompt', methods=['GET'])
def get_session_prompt(session_id):
    db = get_db()
    s = db.execute("SELECT * FROM sessions WHERE id=?", (session_id,)).fetchone()
    if not s:
        db.close()
        return jsonify({"error": "Session not found"}), 404
    
    lesson_id = s["lesson_id"]
    user_id = s["user_id"]
    
    # Obtener conteo de respuestas correctas
    correct_count = db.execute("SELECT COUNT(*) as c FROM attempts WHERE session_id=? AND correct=1", 
                              (session_id,)).fetchone()["c"]
    
    # Obtener paso actual del Lesson Service
    try:
        response = requests.get(f"{LESSON_SERVICE_URL}/lessons/{lesson_id}/steps/{correct_count}")
        if response.status_code == 200:
            step = response.json()
            attempts = db.execute("SELECT COUNT(*) as c FROM attempts WHERE session_id=? AND step_index=?", 
                                (session_id, correct_count)).fetchone()["c"]
            score = s["score"]
            
            db.close()
            return jsonify({
                "finished": False,
                "prompt": step["prompt"],
                "target": step["target"],
                "step_index": correct_count,
                "max_attempts": step.get("max_attempts", 3),
                "attempts": attempts,
                "score": score,
                "user_id": user_id
            })
        else:
            # No hay más pasos - lección completada
            db.close()
            next_lesson = get_next_lesson(lesson_id)
            return jsonify({
                "finished": True,
                "score": s["score"],
                "next_lesson": next_lesson,
                "user_id": user_id
            })
    except requests.exceptions.RequestException:
        db.close()
        return jsonify({"error": "Lesson service unavailable"}), 503

def get_next_lesson(current_lesson_id):
    try:
        response = requests.get(f"{LESSON_SERVICE_URL}/lessons")
        if response.status_code == 200:
            lessons = response.json()
            # Lógica simple para obtener siguiente lección
            current_index = None
            for i, lesson in enumerate(lessons):
                if lesson['id'] == current_lesson_id:
                    current_index = i
                    break
            if current_index is not None and current_index + 1 < len(lessons):
                return lessons[current_index + 1]['id']
    except:
        pass
    return None

@app.route('/sessions/<session_id>/submit', methods=['POST'])
def submit_answer(session_id):
    data = request.get_json()
    answer = (data.get('answer') or '').strip().lower()
    
    if not answer:
        return jsonify({"error": "Answer required"}), 400
    
    db = get_db()
    s = db.execute("SELECT * FROM sessions WHERE id=?", (session_id,)).fetchone()
    if not s:
        db.close()
        return jsonify({"error": "Session not found"}), 404
    
    lesson_id = s["lesson_id"]
    user_id = s["user_id"]
    correct_count = db.execute("SELECT COUNT(*) as c FROM attempts WHERE session_id=? AND correct=1", 
                              (session_id,)).fetchone()["c"]
    
    # Obtener paso actual
    try:
        response = requests.get(f"{LESSON_SERVICE_URL}/lessons/{lesson_id}/steps/{correct_count}")
        if response.status_code != 200:
            db.close()
            return jsonify({"finished": True})
        step = response.json()
    except requests.exceptions.RequestException:
        db.close()
        return jsonify({"error": "Lesson service unavailable"}), 503
    
    target = (step.get("target") or "").lower()
    prev_attempts = db.execute("SELECT COUNT(*) as c FROM attempts WHERE session_id=? AND step_index=?", 
                              (session_id, correct_count)).fetchone()["c"]
    attempts_now = prev_attempts + 1
    is_correct = (answer == target)
    ts = now_ms()
    
    db.execute("INSERT INTO attempts (session_id, lesson_id, user_id, step_index, answer, correct, attempts, ts) VALUES (?,?,?,?,?,?,?,?)",
               (session_id, lesson_id, user_id, correct_count, answer, 1 if is_correct else 0, attempts_now, ts))
    
    if is_correct:
        db.execute("UPDATE sessions SET score = score + 1 WHERE id=?", (session_id,))
    
    db.commit()
    
    res = {"correct": is_correct, "attempts": attempts_now, "max_attempts": step.get("max_attempts", 3)}
    
    if not is_correct and attempts_now >= (step.get("max_attempts") or 3):
        res["hint"] = step.get("hint") or f"Pista: la respuesta es '{target}'"
    elif is_correct:
        # Verificar si es el último paso
        try:
            next_response = requests.get(f"{LESSON_SERVICE_URL}/lessons/{lesson_id}/steps/{correct_count + 1}")
            if next_response.status_code != 200:
                db.execute("UPDATE sessions SET finished_at=? WHERE id=?", (ts, session_id))
                db.commit()
                res["finished"] = True
        except:
            pass
    
    db.close()
    return jsonify(res)

@app.route('/sessions/<session_id>/skip', methods=['POST'])
def skip_step(session_id):
    db = get_db()
    s = db.execute("SELECT * FROM sessions WHERE id=?", (session_id,)).fetchone()
    if not s:
        db.close()
        return jsonify({"error": "Session not found"}), 404
    
    lesson_id = s["lesson_id"]
    user_id = s["user_id"]
    correct_count = db.execute("SELECT COUNT(*) as c FROM attempts WHERE session_id=? AND correct=1", 
                              (session_id,)).fetchone()["c"]
    ts = now_ms()
    
    db.execute("INSERT INTO attempts (session_id, lesson_id, user_id, step_index, answer, correct, attempts, ts) VALUES (?,?,?,?,?,?,?,?)",
               (session_id, lesson_id, user_id, correct_count, "__SKIP__", 0, 1, ts))
    db.commit()
    db.close()
    return jsonify({"ok": True})

@app.route('/teacher/progress', methods=['GET'])
def get_teacher_progress():
    try:
        # Obtener estudiantes del User Service
        response = requests.get(f"{USER_SERVICE_URL}/users/role/student")
        if response.status_code != 200:
            return jsonify({"error": "Cannot fetch students"}), 500
        
        students = response.json()
        db = get_db()
        rows = []
        
        for student in students:
            student_id = student["id"]
            # Estadísticas de intentos
            q = db.execute("SELECT COUNT(*) as attempts, SUM(correct) as corrects, MAX(ts) as last_ts FROM attempts WHERE user_id=?", 
                          (student_id,)).fetchone()
            attempts = q["attempts"] or 0
            corrects = q["corrects"] or 0
            accuracy = round(corrects/attempts*100, 2) if attempts > 0 else 0
            
            # Lecciones completadas
            completed = db.execute("SELECT COUNT(DISTINCT lesson_id) as c FROM sessions WHERE user_id=? AND finished_at IS NOT NULL", 
                                 (student_id,)).fetchone()["c"]
            
            last_ts = q["last_ts"]
            last_activity = None
            if last_ts:
                try:
                    last_activity = time.strftime("%Y-%m-%d %H:%M:%S", time.localtime(last_ts/1000))
                except:
                    last_activity = last_ts
            
            rows.append({
                "name": student["full_name"],
                "attempts": attempts,
                "corrects": corrects,
                "accuracy": accuracy,
                "completed": completed,
                "last_activity": last_activity
            })
        
        db.close()
        return jsonify(rows)
    
    except requests.exceptions.RequestException:
        return jsonify({"error": "User service unavailable"}), 503

if __name__ == '__main__':
    print("Session Service arrancando en http://127.0.0.1:5003")
    app.run(debug=True, port=5003)
