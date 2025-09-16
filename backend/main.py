import cv2
import numpy as np
import time
from imutils.video import VideoStream, FPS
import imutils
import os
from collections import defaultdict

# ---------- YOLOv4 Setup (for weapon detection) ----------
yolo_net = cv2.dnn.readNet("gun_models/yolov4.weights", "gun_models/yolov4.cfg")
with open("gun_models/obj.names", "r") as f:
    yolo_classes = [line.strip() for line in f.readlines()]

yolo_layer_names = yolo_net.getLayerNames()
yolo_output_layers = [yolo_layer_names[i - 1] for i in yolo_net.getUnconnectedOutLayers()]
yolo_colors = np.random.uniform(0, 255, size=(len(yolo_classes), 3))

# ---------- SSD Setup (for general object detection) ----------
CLASSES = ["background", "aeroplane", "bicycle", "bird", "boat",
           "bottle", "bus", "car", "cat", "chair", "cow", "diningtable",
           "dog", "horse", "motorbike", "person", "pottedplant", "sheep",
           "sofa", "train", "tvmonitor"]
COLORS = np.random.uniform(0, 255, size=(len(CLASSES), 3))
ssd_net = cv2.dnn.readNetFromCaffe('object_models/MobileNetSSD_deploy.prototxt.txt',
                                   'object_models/MobileNetSSD_deploy.caffemodel')

# ---------- Initialize video stream ----------
print("[INFO] starting video stream...")
vs = VideoStream(src=0).start()
time.sleep(2.0)
fps = FPS().start()
font = cv2.FONT_HERSHEY_SIMPLEX

# ---------- Create folder to save images ----------
output_dir = "detected_images"
os.makedirs(output_dir, exist_ok=True)

last_saved_time = 0
save_interval = 13  # seconds

while True:
    frame = vs.read()
    frame = imutils.resize(frame, width=600)
    (h, w) = frame.shape[:2]

    detected_objects = set()  

    # ----- MobileNet SSD Detection -----
    blob = cv2.dnn.blobFromImage(cv2.resize(frame, (300, 300)),
                                 0.007843, (300, 300), 127.5)
    ssd_net.setInput(blob)
    detections = ssd_net.forward()

    for i in np.arange(0, detections.shape[2]):
        confidence = detections[0, 0, i, 2]
        if confidence > 0.5:  # Adjusted threshold
            idx = int(detections[0, 0, i, 1])
            box = detections[0, 0, i, 3:7] * np.array([w, h, w, h])
            (startX, startY, endX, endY) = box.astype("int")
            label = CLASSES[idx]
            detected_objects.add(label)
            color = COLORS[idx].astype(int).tolist()
            text = f"{label}: {confidence * 100:.1f}%"

            cv2.rectangle(frame, (startX, startY), (endX, endY), color, 2)
            cv2.putText(frame, text, (startX, startY - 5),
                        font, 0.7, (0, 0, 0), 2, cv2.LINE_AA)
            cv2.putText(frame, text, (startX, startY - 5),
                        font, 0.7, color, 1, cv2.LINE_AA)

    # ----- YOLOv4 Detection -----
    yolo_blob = cv2.dnn.blobFromImage(frame, 1/255.0, (416, 416),
                                      swapRB=True, crop=False)
    yolo_net.setInput(yolo_blob)
    outs = yolo_net.forward(yolo_output_layers)

    class_ids = []
    confidences = []
    boxes = []

    for out in outs:
        for detection in out:
            scores = detection[5:]
            class_id = np.argmax(scores)
            confidence = scores[class_id]
            if confidence > 0.5:  # Adjusted threshold
                center_x = int(detection[0] * w)
                center_y = int(detection[1] * h)
                width_box = int(detection[2] * w)
                height_box = int(detection[3] * h)
                x = int(center_x - width_box / 2)
                y = int(center_y - height_box / 2)
                boxes.append([x, y, width_box, height_box])
                confidences.append(float(confidence))
                class_ids.append(class_id)

    indexes = cv2.dnn.NMSBoxes(boxes, confidences, 0.5, 0.3)  # Adjusted NMS
    if len(indexes) > 0:
        for i in indexes.flatten():
            x, y, w_box, h_box = boxes[i]
            label = yolo_classes[class_ids[i]]
            detected_objects.add(label)
            confidence = confidences[i]
            color = yolo_colors[class_ids[i]].astype(int).tolist()

            cv2.rectangle(frame, (x, y), (x + w_box, y + h_box), color, 2)
            text = f"{label} {confidence * 100:.1f}%"
            cv2.putText(frame, text, (x, y - 5),
                        font, 0.7, (0, 0, 0), 2, cv2.LINE_AA)
            cv2.putText(frame, text, (x, y - 5),
                        font, 0.7, color, 1, cv2.LINE_AA)

    # ----- Save frame if objects detected -----
    current_time = time.time()
    if current_time - last_saved_time >= save_interval and detected_objects:
        object_str = "_".join(detected_objects)
        filename = f"{object_str}_{int(current_time)}.png"
        cv2.imwrite(os.path.join(output_dir, filename), frame)
        print(f"[INFO] Saved {filename}")
        last_saved_time = current_time

    # ----- Display the output frame -----
    cv2.imshow("Real-Time Object Detection", frame)
    key = cv2.waitKey(1) & 0xFF
    if key == ord('q'):
        break

    fps.update()

# ---------- Cleanup ----------
fps.stop()
print("[INFO] elapsed time: {:.2f}".format(fps.elapsed()))
print("[INFO] approx. FPS: {:.2f}".format(fps.fps()))

cv2.destroyAllWindows()
vs.stop()
