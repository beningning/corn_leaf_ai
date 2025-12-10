from flask import Flask, render_template, request, jsonify
import cv2
import numpy as np
from tensorflow.keras.models import load_model
import base64
import os

app = Flask(__name__)

# Load model Keras
model = load_model("trained_model.h5")
CLASS_NAMES = ["Common_Rust_Corn_Leaves", "Gray_Leaf_Spot_Corn_Leaves", "Healthy_Corn_Leaves"]

def preprocess_image(img):
    # Resize sesuai input model
    img = cv2.resize(img, (128,128))
    img = img / 255.0
    img = np.expand_dims(img, axis=0)
    return img

@app.route('/')
def index():
    return render_template("index.html")

@app.route('/predict', methods=['POST'])
def predict():
    data = request.json['image']
    img_data = base64.b64decode(data.split(',')[1])
    nparr = np.frombuffer(img_data, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    
    processed_img = preprocess_image(img)
    preds = model.predict(processed_img)[0]
    class_idx = int(np.argmax(preds))
    confidence = float(preds[class_idx])

    alert = None
    if class_idx in [0,1] and confidence > 0.9:
        alert = CLASS_NAMES[class_idx]

    # return probabilities supaya frontend bisa tampil persentase
    return jsonify({
        "class": CLASS_NAMES[class_idx],
        "confidence": confidence,
        "alert": alert,
        "probabilities": [float(p) for p in preds]
    })

if __name__ == "__main__":
    app.run(debug=True)
