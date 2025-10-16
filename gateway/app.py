import os
from flask import Flask, render_template, request, redirect, url_for, jsonify
import requests
from flask_cors import CORS

base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
template_folder = os.path.join(base_dir, 'templates')

app = Flask(__name__, template_folder=template_folder)
CORS(app)

# Configuración de servicios
USER_SERVICE_URL = "http://localhost:5001"
LESSON_SERVICE_URL = "http://localhost:5002"
SESSION_SERVICE_URL = "http://localhost:5003"

@app.route("/")
def index():
    return render_template("index.html")

# Rutas para estudiantes
@app.route("/students")
def students_list():
    try:
        response = requests.get(f"{USER_SERVICE_URL}/users/role/student")
        if response.status_code == 200:
            return render_template("alumnos.html", students=response.json())
        return "Error fetching students", 500
    except requests.exceptions.RequestException:
        return "User service unavailable", 503

@app.route("/student/<int:user_id>")
def student_home(user_id):
    try:
        user_response = requests.get(f"{USER_SERVICE_URL}/users/{user_id}")
        lessons_response = requests.get(f"{LESSON_SERVICE_URL}/lessons")
        
        if user_response.status_code == 200 and lessons_response.status_code == 200:
            return render_template("student_home.html", 
                                 student=user_response.json(), 
                                 lessons=lessons_response.json())
        return "Error loading student data", 500
    except requests.exceptions.RequestException:
        return "Service unavailable", 503

@app.route("/start/<int:user_id>/<lesson_id>")
def start_session(user_id, lesson_id):
    try:
        response = requests.post(f"{SESSION_SERVICE_URL}/sessions", json={
            "user_id": user_id,
            "lesson_id": lesson_id
        })
        if response.status_code == 201:
            session_data = response.json()
            return redirect(url_for("student_session", session_id=session_data["session_id"]))
        return "Error starting session", 500
    except requests.exceptions.RequestException:
        return "Session service unavailable", 503

@app.route("/student_session/<session_id>")
def student_session(session_id):
    return render_template("student_session.html", session_id=session_id)

# Rutas para profesores
@app.route("/teacher")
def teacher_index():
    try:
        response = requests.get(f"{SESSION_SERVICE_URL}/teacher/progress")
        if response.status_code == 200:
            return render_template("docentes.html", rows=response.json())
        return "Error loading teacher data", 500
    except requests.exceptions.RequestException:
        return "Session service unavailable", 503

@app.route("/teacher/lessons", methods=["GET", "POST"])
def manage_lessons():
    if request.method == "POST":
        try:
            response = requests.post(f"{LESSON_SERVICE_URL}/lessons", json=request.form.to_dict())
            if response.status_code == 201:
                return redirect(url_for("manage_lessons"))
            return "Error creating lesson", 500
        except requests.exceptions.RequestException:
            return "Lesson service unavailable", 503
    
    try:
        response = requests.get(f"{LESSON_SERVICE_URL}/lessons")
        if response.status_code == 200:
            return render_template("teacher_lessons.html", lessons=response.json())
        return "Error loading lessons", 500
    except requests.exceptions.RequestException:
        return "Lesson service unavailable", 503

# Rutas para administradores
@app.route("/admin")
def admin_index():
    try:
        users_response = requests.get(f"{USER_SERVICE_URL}/users")
        devices_response = requests.get(f"{USER_SERVICE_URL}/devices")
        
        if users_response.status_code == 200 and devices_response.status_code == 200:
            return render_template("admin.html", 
                                 users=users_response.json(), 
                                 devices=devices_response.json())
        return "Error loading admin data", 500
    except requests.exceptions.RequestException:
        return "User service unavailable", 503

# API endpoints que delegan a los microservicios
@app.route("/api/session_prompt/<session_id>")
def api_session_prompt(session_id):
    try:
        response = requests.get(f"{SESSION_SERVICE_URL}/sessions/{session_id}/prompt")
        return jsonify(response.json()), response.status_code
    except requests.exceptions.RequestException:
        return jsonify({"error": "Session service unavailable"}), 503


@app.route('/api/students')
def api_students():
    try:
        response = requests.get(f"{USER_SERVICE_URL}/users/role/student")
        return jsonify(response.json()), response.status_code
    except requests.exceptions.RequestException:
        return jsonify({"error": "User service unavailable"}), 503


@app.route('/api/lessons')
def api_lessons():
    try:
        response = requests.get(f"{LESSON_SERVICE_URL}/lessons")
        return jsonify(response.json()), response.status_code
    except requests.exceptions.RequestException:
        return jsonify({"error": "Lesson service unavailable"}), 503


@app.route('/api/lessons', methods=['POST'])
def api_create_lesson():
    try:
        # forward JSON payload to lesson service
        response = requests.post(f"{LESSON_SERVICE_URL}/lessons", json=request.json)
        return jsonify(response.json() if response.content else {}), response.status_code
    except requests.exceptions.RequestException:
        return jsonify({"error": "Lesson service unavailable"}), 503


# compatibility alias used by some frontend calls
@app.route('/api/teacher/lessons', methods=['GET', 'POST'])
def api_teacher_lessons():
    if request.method == 'POST':
        try:
            response = requests.post(f"{LESSON_SERVICE_URL}/lessons", json=request.json)
            return jsonify(response.json() if response.content else {}), response.status_code
        except requests.exceptions.RequestException:
            return jsonify({"error": "Lesson service unavailable"}), 503
    # GET fallback
    try:
        response = requests.get(f"{LESSON_SERVICE_URL}/lessons")
        return jsonify(response.json()), response.status_code
    except requests.exceptions.RequestException:
        return jsonify({"error": "Lesson service unavailable"}), 503


@app.route('/api/teacher/progress')
def api_teacher_progress():
    try:
        response = requests.get(f"{SESSION_SERVICE_URL}/teacher/progress")
        return jsonify(response.json()), response.status_code
    except requests.exceptions.RequestException:
        return jsonify({"error": "Session service unavailable"}), 503


@app.route('/api/user/<int:user_id>')
def api_user(user_id):
    try:
        response = requests.get(f"{USER_SERVICE_URL}/users/{user_id}")
        return jsonify(response.json()), response.status_code
    except requests.exceptions.RequestException:
        return jsonify({"error": "User service unavailable"}), 503


@app.route('/api/admin')
def api_admin():
    try:
        users_resp = requests.get(f"{USER_SERVICE_URL}/users")
        devices_resp = requests.get(f"{USER_SERVICE_URL}/devices")
        users = users_resp.json() if users_resp.status_code == 200 else []
        devices = devices_resp.json() if devices_resp.status_code == 200 else []
        return jsonify({"users": users, "devices": devices}), 200
    except requests.exceptions.RequestException:
        return jsonify({"error": "User service unavailable"}), 503

@app.route("/api/submit/<session_id>", methods=["POST"])
def api_submit(session_id):
    try:
        response = requests.post(f"{SESSION_SERVICE_URL}/sessions/{session_id}/submit", 
                               json=request.json)
        return jsonify(response.json()), response.status_code
    except requests.exceptions.RequestException:
        return jsonify({"error": "Session service unavailable"}), 503

@app.route("/api/skip/<session_id>", methods=["POST"])
def api_skip(session_id):
    try:
        response = requests.post(f"{SESSION_SERVICE_URL}/sessions/{session_id}/skip")
        return jsonify(response.json()), response.status_code
    except requests.exceptions.RequestException:
        return jsonify({"error": "Session service unavailable"}), 503

@app.route("/admin/create_user", methods=["POST"])
def create_user():
    try:
        payload = request.get_json() or request.form.to_dict()
        response = requests.post(f"{USER_SERVICE_URL}/users", json=payload)
        if response.status_code == 201:
            # return JSON for AJAX clients
            if request.is_json or request.headers.get('Accept') == 'application/json':
                return jsonify(response.json() if response.content else {"message": "User created"}), 201
            return redirect(url_for("admin_index"))
        return "Error creating user", 500
    except requests.exceptions.RequestException:
        return "User service unavailable", 503


@app.route('/api/admin/create_user', methods=['POST'])
def api_create_user():
    try:
        payload = request.get_json() or request.form.to_dict()
        response = requests.post(f"{USER_SERVICE_URL}/users", json=payload)
        if response.status_code == 201:
            return jsonify(response.json() if response.content else {"message": "User created"}), 201
        return jsonify({"error": "Error creating user"}), 500
    except requests.exceptions.RequestException:
        return jsonify({"error": "User service unavailable"}), 503

@app.route("/admin/create_device", methods=["POST"])
def create_device():
    try:
        payload = request.get_json() or request.form.to_dict()
        response = requests.post(f"{USER_SERVICE_URL}/devices", json=payload)
        if response.status_code == 201:
            if request.is_json or request.headers.get('Accept') == 'application/json':
                return jsonify(response.json() if response.content else {"message": "Device created"}), 201
            return redirect(url_for("admin_index"))
        return "Error creating device", 500
    except requests.exceptions.RequestException:
        return "User service unavailable", 503


@app.route('/api/admin/create_device', methods=['POST'])
def api_create_device():
    try:
        payload = request.get_json() or request.form.to_dict()
        response = requests.post(f"{USER_SERVICE_URL}/devices", json=payload)
        if response.status_code == 201:
            return jsonify(response.json() if response.content else {"message": "Device created"}), 201
        return jsonify({"error": "Error creating device"}), 500
    except requests.exceptions.RequestException:
        return jsonify({"error": "User service unavailable"}), 503

@app.route("/admin/assign", methods=["POST"])
def assign_device():
    try:
        payload = request.get_json() or request.form.to_dict()
        response = requests.post(f"{USER_SERVICE_URL}/devices/assign", json=payload)
        if response.status_code == 200:
            if request.is_json or request.headers.get('Accept') == 'application/json':
                return jsonify(response.json() if response.content else {"message": "Device assigned"}), 200
            return redirect(url_for("admin_index"))
        return "Error assigning device", 500
    except requests.exceptions.RequestException:
        return "User service unavailable", 503


@app.route('/api/admin/assign', methods=['POST'])
def api_assign_device():
    try:
        payload = request.get_json() or request.form.to_dict()
        response = requests.post(f"{USER_SERVICE_URL}/devices/assign", json=payload)
        if response.status_code == 200:
            return jsonify(response.json() if response.content else {"message": "Device assigned"}), 200
        return jsonify({"error": "Error assigning device"}), 500
    except requests.exceptions.RequestException:
        return jsonify({"error": "User service unavailable"}), 503

if __name__ == "__main__":
    print("API Gateway arrancando en http://127.0.0.1:5000")
    app.run(debug=True, port=5000)
