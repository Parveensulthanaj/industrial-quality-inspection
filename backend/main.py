import io
import json
import os
from pathlib import Path
from functools import lru_cache

import numpy as np
from PIL import Image, UnidentifiedImageError
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "models" / "quality_model.keras"
LABELS_PATH = BASE_DIR / "models" / "class_names.json"
MAX_IMAGE_BYTES = 4 * 1024 * 1024

app = FastAPI(
    title="Industrial Quality Inspection API",
    version="1.0.0"
)

allowed_origins = [
    item.strip()
    for item in os.getenv(
        "ALLOWED_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if item.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


@lru_cache(maxsize=1)
def load_artifacts():
    if not MODEL_PATH.exists():
        raise FileNotFoundError(f"Missing model: {MODEL_PATH}")
    if not LABELS_PATH.exists():
        raise FileNotFoundError(f"Missing labels: {LABELS_PATH}")

    import tensorflow as tf
    model = tf.keras.models.load_model(MODEL_PATH)

    with LABELS_PATH.open("r", encoding="utf-8") as file:
        class_names = json.load(file)

    if not isinstance(class_names, list) or not class_names:
        raise ValueError("class_names.json must contain a non-empty JSON list.")

    return model, [str(name) for name in class_names]


@app.get("/")
def root():
    return {"message": "Industrial Quality Inspection API", "health": "/health", "docs": "/docs"}


@app.get("/health")
def health():
    return {
        "status": "ok",
        "model_files_present": MODEL_PATH.exists() and LABELS_PATH.exists(),
        "model_loaded": load_artifacts.cache_info().currsize > 0
    }


@app.post("/inspect")
async def inspect_product(
    file: UploadFile = File(...),
    threshold: float = Form(0.75)
):
    if not 0.50 <= threshold <= 0.99:
        raise HTTPException(status_code=400, detail="Threshold must be between 0.50 and 0.99.")

    if file.content_type not in {"image/jpeg", "image/png", "image/webp"}:
        raise HTTPException(status_code=415, detail="Upload a JPG, PNG, or WEBP image.")

    image_bytes = await file.read()
    if not image_bytes:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")
    if len(image_bytes) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=413, detail="Image is too large. Upload an image under 4 MB.")

    try:
        image = Image.open(io.BytesIO(image_bytes)).convert("RGB").resize((224, 224))
    except (UnidentifiedImageError, OSError):
        raise HTTPException(status_code=400, detail="The file is not a valid image.")

    try:
        model, class_names = load_artifacts()
    except Exception as error:
        raise HTTPException(status_code=503, detail=f"Model is not ready: {error}")

    # The existing training model includes MobileNetV2 preprocess_input
    # inside the model graph. Do not preprocess the image again here.
    image_array = np.expand_dims(np.asarray(image, dtype=np.float32), axis=0)

    try:
        probabilities = model.predict(image_array, verbose=0)[0]
    except Exception as error:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {error}")

    if len(probabilities) != len(class_names):
        raise HTTPException(status_code=500, detail="Model output count does not match class_names.json.")

    predicted_index = int(np.argmax(probabilities))
    predicted_class = class_names[predicted_index].strip()
    confidence = float(probabilities[predicted_index])
    label = predicted_class.lower()

    if label == "good" and confidence >= threshold:
        decision = "GOOD"
    elif label == "defective" and confidence >= threshold:
        decision = "DEFECTIVE"
    else:
        decision = "UNKNOWN"

    return {
        "filename": file.filename or "uploaded-image",
        "predicted_class": predicted_class,
        "decision": decision,
        "confidence": round(confidence, 4),
        "confidence_percent": round(confidence * 100, 2),
        "threshold": threshold,
        "probabilities": {
            name: round(float(probabilities[index]), 4)
            for index, name in enumerate(class_names)
        },
        "action": "ACCEPT" if decision == "GOOD" else "REJECT"
    }
