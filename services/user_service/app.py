import os
from flask import Flask, jsonify, request
from flask_cors import CORS
from werkzeug.security import generate_password_hash
import sqlite3
import time
import uuid

service_dir = os.path.abspath(os.path.dirname(__file__))
db_path = os.path.join(service_dir, 'user_service.db')

app = Flask(__name__)
CORS(app)

def init_db():
    conn = sqlite3.connect(db_path)
    c = conn.cursor()
    c.execute('''CREATE TABLE IF NOT EXISTS users
                 (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT UNIQUE, full_name TEXT, role TEXT, password TEXT)''')
    c.execute('''CREATE TABLE IF NOT EXISTS devices
                 (id TEXT PRIMARY KEY, name TEXT, last_seen INTEGER, assigned_user_id INTEGER)''')
    # table to keep simple counters (e.g., for device numeric ids)
    c.execute('''CREATE TABLE IF NOT EXISTS counters
                 (k TEXT PRIMARY KEY, v INTEGER)''')
    conn.commit()
    conn.close()

init_db()

def get_db():
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    return conn

def now_ms():
    return int(time.time() * 1000)

@app.route('/users', methods=['GET'])
def get_users():
    db = get_db()
    users = db.execute("SELECT * FROM users").fetchall()
    db.close()
    return jsonify([dict(user) for user in users])

@app.route('/users/<int:user_id>', methods=['GET'])
def get_user(user_id):
    db = get_db()
    user = db.execute("SELECT * FROM users WHERE id=?", (user_id,)).fetchone()
    db.close()
    if user:
        return jsonify(dict(user))
    return jsonify({"error": "User not found"}), 404

@app.route('/users/role/<role>', methods=['GET'])
def get_users_by_role(role):
    db = get_db()
    users = db.execute("SELECT id, full_name, username FROM users WHERE role=?", (role,)).fetchall()
    db.close()
    return jsonify([dict(user) for user in users])

@app.route('/users', methods=['POST'])
def create_user():
    data = request.get_json()
    username = data.get('username')
    full_name = data.get('full_name')
    role = data.get('role', 'student')
    pwd = data.get('password', '1234')
    
    if not username:
        return jsonify({"error": "Username required"}), 400
    
    db = get_db()
    try:
        db.execute("INSERT INTO users (username, full_name, role, password) VALUES (?,?,?,?)",
                   (username, full_name, role, generate_password_hash(pwd)))
        db.commit()
        db.close()
        return jsonify({"message": "User created"}), 201
    except sqlite3.IntegrityError:
        db.close()
        return jsonify({"error": "Username already exists"}), 400

@app.route('/devices', methods=['GET'])
def get_devices():
    db = get_db()
    devices = db.execute("SELECT * FROM devices").fetchall()
    db.close()
    return jsonify([dict(device) for device in devices])

@app.route('/devices', methods=['POST'])
def create_device():
    data = request.get_json()
    # allow device_id to be omitted; auto-generate a short unique id if missing
    device_id = data.get('device_id')
    name = data.get('name', 'ESP32')

    db = get_db()
    # if device_id not provided, generate a short UUID and ensure uniqueness
    if not device_id:
        # try a few times in case of improbable collision
        for _ in range(6):
            candidate = uuid.uuid4().hex[:8]  # 8 hex chars (32 bits) - short but reasonably unique
            exists = db.execute("SELECT 1 FROM devices WHERE id=?", (candidate,)).fetchone()
            if not exists:
                device_id = candidate
                break
        # fallback: if still not set (very unlikely), append timestamp
        if not device_id:
            device_id = f"dev-{int(time.time())}"

    db.execute("INSERT OR REPLACE INTO devices (id, name, last_seen) VALUES (?,?,?)", 
               (device_id, name, now_ms()))
    db.commit()
    db.close()
    return jsonify({"message": "Device created/updated", "device_id": device_id}), 201

@app.route('/devices/assign', methods=['POST'])
def assign_device():
    data = request.get_json()
    device_id = data.get('device_id')
    user_id = data.get('user_id')
    
    if not device_id:
        return jsonify({"error": "Device ID required"}), 400
    
    db = get_db()
    db.execute("UPDATE devices SET assigned_user_id=? WHERE id=?", 
               (user_id if user_id else None, device_id))
    db.commit()
    db.close()
    return jsonify({"message": "Device assigned"}), 200

if __name__ == '__main__':
    print("User Service arrancando en http://127.0.0.1:5001")
    app.run(debug=True, port=5001)
