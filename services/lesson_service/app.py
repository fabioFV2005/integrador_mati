import os
from flask import Flask, jsonify, request
from flask_cors import CORS
import sqlite3

service_dir = os.path.abspath(os.path.dirname(__file__))
db_path = os.path.join(service_dir, 'lesson_service.db')

app = Flask(__name__)
CORS(app)

def init_db():
    conn = sqlite3.connect(db_path)
    c = conn.cursor()
    c.execute('''CREATE TABLE IF NOT EXISTS lessons
                 (id TEXT PRIMARY KEY, title TEXT, description TEXT)''')
    c.execute('''CREATE TABLE IF NOT EXISTS lesson_steps
                 (lesson_id TEXT, step_index INTEGER, type TEXT, target TEXT, prompt TEXT, hint TEXT, max_attempts INTEGER DEFAULT 3,
                 PRIMARY KEY (lesson_id, step_index))''')
    conn.commit()
    conn.close()

init_db()

def get_db():
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    return conn

@app.route('/lessons', methods=['GET'])
def get_lessons():
    db = get_db()
    lessons = db.execute("SELECT * FROM lessons").fetchall()
    db.close()
    return jsonify([dict(lesson) for lesson in lessons])

@app.route('/lessons/<lesson_id>', methods=['GET'])
def get_lesson(lesson_id):
    db = get_db()
    lesson = db.execute("SELECT * FROM lessons WHERE id=?", (lesson_id,)).fetchone()
    if lesson:
        steps = db.execute("SELECT * FROM lesson_steps WHERE lesson_id=? ORDER BY step_index", (lesson_id,)).fetchall()
        db.close()
        lesson_data = dict(lesson)
        lesson_data['steps'] = [dict(step) for step in steps]
        return jsonify(lesson_data)
    db.close()
    return jsonify({"error": "Lesson not found"}), 404

@app.route('/lessons/<lesson_id>/steps/<int:step_index>', methods=['GET'])
def get_lesson_step(lesson_id, step_index):
    db = get_db()
    step = db.execute("SELECT * FROM lesson_steps WHERE lesson_id=? AND step_index= ?", 
                     (lesson_id, step_index)).fetchone()
    db.close()
    if step:
        return jsonify(dict(step))
    return jsonify({"error": "Step not found"}), 404

@app.route('/lessons', methods=['POST'])
def create_lesson():
    data = request.get_json()
    lesson_id = data.get('lesson_id')
    title = data.get('title')
    desc = data.get('description', '')
    
    if not lesson_id or not title:
        return jsonify({"error": "Lesson ID and title required"}), 400
    
    db = get_db()
    db.execute("INSERT OR REPLACE INTO lessons (id, title, description) VALUES (?,?,?)", 
               (lesson_id, title, desc))
    
    # Procesar pasos si se proporcionan
    steps_text = data.get('steps', '')
    if steps_text:
        db.execute("DELETE FROM lesson_steps WHERE lesson_id=?", (lesson_id,))
        lines = [l.strip() for l in steps_text.split("\n") if l.strip()]
        for idx, line in enumerate(lines):
            parts = line.split("|")
            target = parts[0].strip()
            prompt = parts[1].strip() if len(parts) > 1 else f"Escribe {target}"
            hint = parts[2].strip() if len(parts) > 2 else ""
            db.execute("INSERT INTO lesson_steps (lesson_id, step_index, type, target, prompt, hint) VALUES (?,?,?,?,?,?)",
                      (lesson_id, idx, "write_char", target, prompt, hint))
    
    db.commit()
    db.close()
    return jsonify({"message": "Lesson created/updated"}), 201

if __name__ == '__main__':
    print("Lesson Service arrancando en http://127.0.0.1:5002")
    app.run(debug=True, port=5002)
