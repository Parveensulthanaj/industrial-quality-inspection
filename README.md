# Self-Learning Machine Learning System for Industrial Quality Inspection

## Project Overview

The **Self-Learning Machine Learning System for Industrial Quality Inspection** is an AI-powered application designed to automate bottle quality inspection using machine learning and computer vision.

The system analyzes uploaded bottle images and classifies products into three categories:

- **Good:** Accepts products that meet quality standards.
- **Defective:** Rejects products with visible quality defects.
- **Unknown:** Flags unrecognized or low-confidence images for rejection or further inspection.

The application provides a dashboard to monitor inspection results, product counts, confidence scores, and inspection history.

## Objectives

- Automate industrial bottle quality inspection.
- Identify good and defective products using a trained ML model.
- Reject unknown or uncertain images.
- Display inspection results through an interactive dashboard.
- Improve inspection consistency and reduce manual effort.

## Technologies Used

| Component | Technology |
|---|---|
| Frontend | React.js |
| UI | HTML, CSS, JavaScript |
| Backend | Python, FastAPI |
| Machine Learning | TensorFlow, Keras |
| Image Processing | Pillow, NumPy |
| Deployment | Vercel |

## System Architecture

```text
        User
         |
         v
   React Frontend
         |
         v
    FastAPI Backend
         |
         v
 TensorFlow ML Model
         |
         v
 Image Classification
         |
    +----+----+
    |    |    |
   Good Defective Unknown
    |    |    |
  Accept Reject Reject
         |
         v
   Dashboard Results
```

## Project Structure

```text
industrial-quality-inspection/
│
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   ├── .python-version
│   └── models/
│       ├── quality_model.keras
│       └── class_names.json
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   └── vercel.json
│
└── README.md
```

## Key Features

### 1. Automated Quality Inspection
Upload bottle images and receive machine learning predictions.

### 2. Product Classification
Classifies inspected images into Good, Defective, and Unknown categories.

### 3. Confidence Score
Displays the model's prediction confidence for each inspection.

### 4. Smart Rejection
Rejects defective products and handles unknown or uncertain predictions.

### 5. Inspection Dashboard
Displays:
- Total products inspected
- Good products
- Defective products
- Unknown products
- Good yield percentage
- Recent inspection history

## Installation and Setup

### Prerequisites

- Python 3.12
- Node.js and npm
- Git

### Backend Setup

Navigate to the backend folder:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv .venv
```

Activate it on Windows:

```powershell
.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI server:

```bash
uvicorn main:app --reload
```

Backend URL:

```text
http://127.0.0.1:8000
```

### Frontend Setup

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in your terminal.

## Machine Learning Model

The application uses a trained TensorFlow/Keras model for image classification.

**Model file:** `quality_model.keras`

**Class labels:** `class_names.json`

The model predicts the quality category of the uploaded bottle image. A confidence threshold is used to handle uncertain predictions.

Note: Unknown-object rejection depends on the model's training data and classification logic. Confidence thresholds alone cannot guarantee detection of every unfamiliar object.

## Deployment

The project is structured for deployment using Vercel.

- Frontend: React + Vite
- Backend: FastAPI + TensorFlow

The frontend and backend require separate deployment configurations. The backend must support the TensorFlow runtime and model file size.

## Future Enhancements

- Real-time bottle inspection using a camera.
- Integration with industrial conveyor systems.
- Improved defect detection with additional training images.
- Automated inspection reports.
- Cloud-based inspection history and analytics.
- Continuous model improvement using reviewed inspection data.

## Author

**Parveen Sulthana J**

B.E. Computer Science and Engineering

Saveetha Engineering College

## License

This project is developed for academic and educational purposes.
