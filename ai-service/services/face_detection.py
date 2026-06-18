import base64
import os

import cv2
import mediapipe as mp
from mediapipe.tasks import python
from mediapipe.tasks.python import vision
import numpy as np


MODEL_PATH = os.path.join(os.path.dirname(__file__), '..', 'efficientdet_lite0.tflite')
try:
    base_options = python.BaseOptions(model_asset_path=MODEL_PATH)
    options = vision.ObjectDetectorOptions(base_options=base_options, score_threshold=0.4)
    detector = vision.ObjectDetector.create_from_options(options)
except Exception:
    detector = None

def analyze_frame(image_base64):
    if not image_base64:
        return {"face_count": 0, "objects": [], "is_obstructed": False}
    try:
        payload = image_base64.split(",", 1)[-1]
        image_bytes = base64.b64decode(payload)
        frame = cv2.imdecode(np.frombuffer(image_bytes, np.uint8), cv2.IMREAD_COLOR)
        if frame is None:
            return {"face_count": 0, "objects": [], "is_obstructed": False}
        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        
        face_count = 0
        with mp.solutions.face_detection.FaceDetection(model_selection=0, min_detection_confidence=0.5) as face_detector:
            results = face_detector.process(rgb)
            face_count = len(results.detections or [])
            
        objects = []
        if detector:
            mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)
            detection_result = detector.detect(mp_image)
            for detection in detection_result.detections:
                objects.append(detection.categories[0].category_name)
        
        # Check brightness to determine obstruction (e.g. thumb over camera)
        gray = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)
        brightness = cv2.mean(gray)[0]
        is_obstructed = brightness < 15
                
        return {"face_count": face_count, "objects": objects, "is_obstructed": is_obstructed}
    except Exception:
        return {"face_count": 0, "objects": [], "is_obstructed": False}

def classify_event(face_count, objects, is_obstructed):
    event_type = "FACE_PRESENT"
    confidence = 0.99
    
    if is_obstructed:
        return "CAMERA_OBSTRUCTED", 0.95
        
    if face_count == 0:
        event_type = "NO_FACE"
        confidence = 0.92
    elif face_count > 1:
        event_type = "MULTIPLE_FACES"
        confidence = 0.9

    return event_type, confidence
