import sqlite3, os, time
from werkzeug.security import generate_password_hash

DB_FILE = "braille_full.db"

def get_db():
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    return conn

def now_ms():
    return int(time.time()*1000)

def init_db():
    if os.path.exists(DB_FILE):
        return
    print("[db] creando DB de demo:", DB_FILE)
    conn = sqlite3.connect(DB_FILE)
    c = conn.cursor()
    c.executescript("""
    PRAGMA foreign_keys = ON;
    CREATE TABLE users (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT UNIQUE, full_name TEXT, role TEXT, password TEXT);
    CREATE TABLE devices (id TEXT PRIMARY KEY, name TEXT, assigned_user_id INTEGER, last_seen INTEGER, FOREIGN KEY(assigned_user_id) REFERENCES users(id));
    CREATE TABLE lessons (id TEXT PRIMARY KEY, title TEXT, description TEXT);
    CREATE TABLE lesson_steps (id INTEGER PRIMARY KEY AUTOINCREMENT, lesson_id TEXT, step_index INTEGER, type TEXT, target TEXT, prompt TEXT, hint TEXT, max_attempts INTEGER DEFAULT 3);
    CREATE TABLE sessions (id TEXT PRIMARY KEY, lesson_id TEXT, user_id INTEGER, started_at INTEGER, finished_at INTEGER, score INTEGER DEFAULT 0);
    CREATE TABLE attempts (id INTEGER PRIMARY KEY AUTOINCREMENT, session_id TEXT, lesson_id TEXT, user_id INTEGER, step_index INTEGER, answer TEXT, correct INTEGER DEFAULT 0, attempts INTEGER DEFAULT 0, ts INTEGER);
    """)
    now = now_ms()
    # seed users
    c.execute("INSERT INTO users (username, full_name, role, password) VALUES (?,?,?,?)",
              ("profesor","Profesor Demo","teacher", generate_password_hash("prof123")))
    c.execute("INSERT INTO users (username, full_name, role, password) VALUES (?,?,?,?)",
              ("alumno1","Estudiante Uno","student", generate_password_hash("al1")))
    c.execute("INSERT INTO users (username, full_name, role, password) VALUES (?,?,?,?)",
              ("alumno2","Estudiante Dos","student", generate_password_hash("al2")))
    # devices
    c.execute("INSERT INTO devices (id, name, assigned_user_id, last_seen) VALUES (?,?,?,?)",
              ("device_1","Teclado A", 2, now))
    c.execute("INSERT INTO devices (id, name, assigned_user_id, last_seen) VALUES (?,?,?,?)",
              ("device_2","Teclado B", 3, now))
    # lessons and steps
    c.execute("INSERT INTO lessons (id, title, description) VALUES (?,?,?)",
              ("practice_1","Práctica 1 — Letras","Aprender letras A,B,C"))
    steps = [
      ("practice_1", 0, "write_char", "a", "Escribe la letra A", "La A es el punto 1", 3),
      ("practice_1", 1, "write_char", "b", "Escribe la letra B", "La B es puntos 1 y 2", 3),
      ("practice_1", 2, "write_char", "c", "Escribe la letra C", "La C es puntos 1 y 4", 3),
    ]
    c.executemany("INSERT INTO lesson_steps (lesson_id, step_index, type, target, prompt, hint, max_attempts) VALUES (?,?,?,?,?,?,?)", steps)
    c.execute("INSERT INTO lessons (id, title, description) VALUES (?,?,?)",
              ("practice_2","Práctica 2 — Palabras cortas","Escribir palabras simples"))
    steps2 = [
      ("practice_2", 0, "write_char", "m", "Escribe la letra M", "M: ...", 3),
      ("practice_2", 1, "write_char", "n", "Escribe la letra N", "N: ...", 3),
    ]
    c.executemany("INSERT INTO lesson_steps (lesson_id, step_index, type, target, prompt, hint, max_attempts) VALUES (?,?,?,?,?,?,?)", steps2)
    conn.commit()
    conn.close()
    print("[db] seed completado.")
