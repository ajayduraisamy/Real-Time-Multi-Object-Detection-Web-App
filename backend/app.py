from flask import Flask, request, jsonify, session, send_from_directory, Response
from flask_cors import CORS
import sqlite3
from werkzeug.security import generate_password_hash, check_password_hash
import cv2
import numpy as np
import time
import imutils
import os
from collections import defaultdict
import threading
from datetime import datetime

# ---------- App Setup ----------
app = Flask(__name__)
CORS(app, supports_credentials=True, origins="http://localhost:5173")
app.secret_key = 'wverihdfuvuwi2482'

# ---------- Database Setup ----------
def get_db_connection():
    conn = sqlite3.connect('object_db')
    conn.row_factory = sqlite3.Row
    return conn

def create_tables():
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            number TEXT NOT NULL,
            password TEXT NOT NULL
        )
    ''')

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS detection_log (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            email TEXT,
            object_name TEXT,
            image_path TEXT,
            detected_at TEXT,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
    ''')

    conn.commit()
    cursor.close()
    conn.close()

create_tables()

# ---------- Global Variables ----------
output_dir = "detected_images"
os.makedirs(output_dir, exist_ok=True)

object_counters = defaultdict(int)
detection_thread = None
detection_running = False
detection_lock = threading.Lock()
frame_lock = threading.Lock()
current_frame = None
vs = None
detection_results = []
last_detected = defaultdict(lambda: 0)
DETECTION_COOLDOWN = 5  # seconds

# ---------- Load Models ----------
yolo_net = cv2.dnn.readNet("gun_models/yolov4.weights", "gun_models/yolov4.cfg")
with open("gun_models/obj.names", "r") as f:
    yolo_classes = [line.strip() for line in f.readlines()]
yolo_layer_names = yolo_net.getLayerNames()
yolo_output_layers = [yolo_layer_names[i - 1] for i in yolo_net.getUnconnectedOutLayers()]

CLASSES = ["background", "aeroplane", "bicycle", "bird", "boat",
           "bottle", "bus", "car", "cat", "chair", "cow", "diningtable",
           "dog", "horse", "motorbike", "person", "pottedplant", "sheep",
           "sofa", "train", "tvmonitor"]

ssd_net = cv2.dnn.readNetFromCaffe('object_models/MobileNetSSD_deploy.prototxt.txt',
                                   'object_models/MobileNetSSD_deploy.caffemodel')

# ---------- Routes ----------

@app.route('/', methods=['GET'])
def home():
    return jsonify({"status": "running", "message": "API is up and running"}), 200

@app.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    name = data.get('name')
    email = data.get('email')
    number = data.get('number')
    password = data.get('password')

    hashed_password = generate_password_hash(password)

    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        cursor.execute('INSERT INTO users (name, email, number, password) VALUES (?, ?, ?, ?)',
                       (name, email, number, hashed_password))
        conn.commit()
        return jsonify({"success": True, "message": "Registration successful"}), 200
    except sqlite3.IntegrityError:
        return jsonify({"success": False, "message": "Email already exists"}), 400
    finally:
        cursor.close()
        conn.close()

@app.route('/login', methods=['POST'])
def login():
    data = request.json
    email = data.get('email')
    password = data.get('password')

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM users WHERE email = ?', (email,))
    user = cursor.fetchone()
    cursor.close()
    conn.close()

    if user and check_password_hash(user['password'], password):
        session['email'] = user['email']
        session['user_id'] = user['id']
        session['name'] = user['name']
        return jsonify({"message": "Login successful"}), 200
    else:
        return jsonify({"message": "Invalid email or password"}), 401

@app.route('/logout', methods=['POST'])
def logout():
    session.clear()
    return jsonify({"message": "Logged out"}), 200

@app.route('/current_user', methods=['GET'])
def current_user():
    if 'user_id' in session:
        return jsonify({
            "user_id": session['user_id'],
            "email": session['email'],
            "name": session['name']
        }), 200
    else:
        return jsonify({"user": None}), 200

@app.route('/profile', methods=['GET'])
def profile():
    if 'email' not in session:
        return jsonify({"message": "Not logged in"}), 401

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT name, email, number FROM users WHERE email = ?", (session['email'],))
    user = cursor.fetchone()
    cursor.close()
    conn.close()

    if not user:
        return jsonify({"message": "User not found"}), 404
    return jsonify(dict(user)), 200





@app.route('/start_detection', methods=['POST'])
def start_detection():
    global detection_thread, detection_running, vs, last_detected

    if 'email' not in session or 'user_id' not in session:
        return jsonify({"message": "Not logged in"}), 401

    with detection_lock:
        if detection_running:
            return jsonify({"message": "Detection already running"}), 400

        vs = cv2.VideoCapture(0)
        if not vs.isOpened():
            return jsonify({"message": "Failed to open camera"}), 500

        detection_running = True
        last_detected.clear()
        detection_thread = threading.Thread(target=run_detection, args=(session['user_id'], session['email']))
        detection_thread.start()

    return jsonify({"message": "Detection started"}), 200

@app.route('/stop_detection', methods=['POST'])
def stop_detection():
    global detection_running, vs
    with detection_lock:
        detection_running = False

    if vs is not None:
        vs.release()
        vs = None

    return jsonify({"message": "Detection stopped, camera off"}), 200

@app.route('/video_feed')
def video_feed():
    def generate():
        global current_frame, detection_running
        while detection_running and vs is not None and vs.isOpened():
            with frame_lock:
                if current_frame is None:
                    continue
                ret, buffer = cv2.imencode('.jpg', current_frame)
                frame_bytes = buffer.tobytes()
            yield (b'--frame\r\n'
                   b'Content-Type: image/jpeg\r\n\r\n' + frame_bytes + b'\r\n')
            time.sleep(0.01)
    return Response(generate(), mimetype='multipart/x-mixed-replace; boundary=frame')


@app.route('/detection_results')
def get_detection_results():
    with frame_lock:
        return jsonify(detection_results)

@app.route('/logs', methods=['GET'])
def get_logs():
    if 'email' not in session:
        return jsonify({"message": "Not logged in"}), 401
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM detection_log WHERE email = ?', (session['email'],))
    logs = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify({"logs": [dict(log) for log in logs]}), 200

@app.route('/detected_images/<filename>')
def serve_image(filename):
    return send_from_directory('detected_images', filename)
# ---------- Detection Function ----------
def run_detection(user_id, email, save_interval=3):
    global detection_running, current_frame, last_detected

    while detection_running and vs is not None and vs.isOpened():
        ret, frame = vs.read()
        if not ret:
            time.sleep(0.01)
            continue
        frame = imutils.resize(frame, width=600)

        detected_objects = set()
        boxes, labels, confidences = [], [], []

        # SSD Detection
        blob = cv2.dnn.blobFromImage(cv2.resize(frame, (300, 300)), 0.007843, (300, 300), 127.5)
        ssd_net.setInput(blob)
        detections = ssd_net.forward()
        for i in range(detections.shape[2]):
            confidence = detections[0, 0, i, 2]
            if confidence > 0.1:
                idx = int(detections[0, 0, i, 1])
                label = CLASSES[idx]
                detected_objects.add(label)
                box = detections[0, 0, i, 3:7] * np.array([frame.shape[1], frame.shape[0],
                                                           frame.shape[1], frame.shape[0]])
                (x1, y1, x2, y2) = box.astype(int)
                boxes.append([x1, y1, x2 - x1, y2 - y1])  # convert to x,y,w,h
                labels.append(label)
                confidences.append(float(confidence))

        # YOLO Detection
        yolo_blob = cv2.dnn.blobFromImage(frame, 0.00392, (416, 416), (0, 0, 0), True, crop=False)
        yolo_net.setInput(yolo_blob)
        outs = yolo_net.forward(yolo_output_layers)
        for out in outs:
            for detection in out:
                scores = detection[5:]
                class_id = np.argmax(scores)
                confidence = scores[class_id]
                if confidence > 0.1:
                    label = yolo_classes[class_id]
                    detected_objects.add(label)
                    center_x = int(detection[0] * frame.shape[1])
                    center_y = int(detection[1] * frame.shape[0])
                    w = int(detection[2] * frame.shape[1])
                    h = int(detection[3] * frame.shape[0])
                    x = int(center_x - w / 2)
                    y = int(center_y - h / 2)
                    boxes.append([x, y, w, h])  # already x,y,w,h
                    labels.append(label)
                    confidences.append(float(confidence))

        # ---------- Apply NMS ----------
        indices = cv2.dnn.NMSBoxes(boxes, confidences, score_threshold=0.5, nms_threshold=0.4)

        filtered_results = []
        if len(indices) > 0:
            for i in indices:
                i = i[0] if isinstance(i, (list, tuple, np.ndarray)) else i
                x, y, w, h = boxes[i]
                label = labels[i]
                confidence = confidences[i]
                color = (0, 255, 0)
                cv2.rectangle(frame, (x, y), (x + w, y + h), color, 2)
                cv2.putText(frame, f"{label} {confidence:.2f}", (x, y - 5),
                            cv2.FONT_HERSHEY_SIMPLEX, 0.5, color, 2)

                filtered_results.append({"label": str(label),
                   "confidence": float(confidence),
                   "box": [int(x), int(y), int(w), int(h)]})


        # Update current frame + results
        with frame_lock:
            current_frame = frame.copy()
            detection_results.clear()
            detection_results.extend(filtered_results)

        # Save detected objects if not recently saved
        current_time = time.time()
        conn = get_db_connection()
        cursor = conn.cursor()
        try:
            for label in detected_objects:
                if current_time - last_detected[label] >= DETECTION_COOLDOWN:
                    object_counters[label] += 1
                    filename = f"{label}_{object_counters[label]:03d}.png"
                    filepath = os.path.join(output_dir, filename)
                    cv2.imwrite(filepath, frame)
                    last_detected[label] = current_time
                    cursor.execute('''
                        INSERT INTO detection_log (user_id, email, object_name, image_path, detected_at)
                        VALUES (?, ?, ?, ?, ?)
                    ''', (user_id, email, label, filepath, time.strftime('%Y-%m-%d %H:%M:%S')))
            conn.commit()
        finally:
            cursor.close()
            conn.close()

        time.sleep(0.01)

    print("Detection thread stopped.")

# ---------- Run App ----------
if __name__ == '__main__':
    app.run(debug=True)
