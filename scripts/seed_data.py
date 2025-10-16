"""Script para crear/seedear las bases de datos locales dentro de cada microservicio."""
import os
import sqlite3
import time
from werkzeug.security import generate_password_hash

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))

def now_ms():
    return int(time.time()*1000)

def seed_user_service():
    p = os.path.join(ROOT, 'services', 'user_service', 'user_service.db')
    if os.path.exists(p):
        print('[seed] user_service.db ya existe, saltando')
        return
    print('[seed] creando', p)
    conn = sqlite3.connect(p)
    c = conn.cursor()
    c.execute('''CREATE TABLE users (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT UNIQUE, full_name TEXT, role TEXT, password TEXT)''')
    c.execute('''CREATE TABLE devices (id TEXT PRIMARY KEY, name TEXT, last_seen INTEGER, assigned_user_id INTEGER)''')
    c.execute("INSERT INTO users (username, full_name, role, password) VALUES (?,?,?,?)",
              ("profesor","Profesor Demo","teacher", generate_password_hash("prof123")))
    c.execute("INSERT INTO users (username, full_name, role, password) VALUES (?,?,?,?)",
              ("alumno1","Estudiante Uno","student", generate_password_hash("al1")))
    c.execute("INSERT INTO users (username, full_name, role, password) VALUES (?,?,?,?)",
              ("alumno2","Estudiante Dos","student", generate_password_hash("al2")))
    now = now_ms()
    c.execute("INSERT INTO devices (id, name, last_seen, assigned_user_id) VALUES (?,?,?,?)",
              ("device_1","Teclado A", now, 2))
    c.execute("INSERT INTO devices (id, name, last_seen, assigned_user_id) VALUES (?,?,?,?)",
              ("device_2","Teclado B", now, 3))
    conn.commit()
    conn.close()

def seed_lesson_service():
    p = os.path.join(ROOT, 'services', 'lesson_service', 'lesson_service.db')
    if os.path.exists(p):
        print('[seed] lesson_service.db ya existe, saltando')
        return
    print('[seed] creando', p)
    conn = sqlite3.connect(p)
    c = conn.cursor()
    c.executescript('''
    CREATE TABLE lessons (id TEXT PRIMARY KEY, title TEXT, description TEXT);
    CREATE TABLE lesson_steps (lesson_id TEXT, step_index INTEGER, type TEXT, target TEXT, prompt TEXT, hint TEXT, max_attempts INTEGER DEFAULT 3, PRIMARY KEY (lesson_id, step_index));
    ''')
    c.execute("INSERT INTO lessons (id, title, description) VALUES (?,?,?)",
              ("practice_1","Práctica 1 — Letras","Aprender letras A,B,C"))
    steps = [
      ("practice_1", 0, "write_char", "a", "Escribe la letra A", "La A es el punto 1", 3),
      ("practice_1", 1, "write_char", "b", "Escribe la letra B", "La B es puntos 1 y 2", 3),
      ("practice_1", 2, "write_char", "c", "Escribe la letra C", "La C es puntos 1 y 4", 3),
    ]
    c.executemany("INSERT INTO lesson_steps (lesson_id, step_index, type, target, prompt, hint, max_attempts) VALUES (?,?,?,?,?,?,?)", steps)
    conn.commit()
    conn.close()

def seed_session_service():
    p = os.path.join(ROOT, 'services', 'session_service', 'session_service.db')
    if os.path.exists(p):
        print('[seed] session_service.db ya existe, saltando')
        return
    print('[seed] creando', p)
    conn = sqlite3.connect(p)
    c = conn.cursor()
    c.executescript('''
    CREATE TABLE sessions (id TEXT PRIMARY KEY, lesson_id TEXT, user_id INTEGER, started_at INTEGER, finished_at INTEGER, score INTEGER DEFAULT 0);
    CREATE TABLE attempts (session_id TEXT, lesson_id TEXT, user_id INTEGER, step_index INTEGER, answer TEXT, correct INTEGER, attempts INTEGER, ts INTEGER);
    ''')
    conn.commit()
    conn.close()

if __name__ == '__main__':
    seed_user_service()
    seed_lesson_service()
    seed_session_service()
    print('[seed] terminado')
