# Industrial Quality Inspection — React + FastAPI + TensorFlow

This starter contains a React/Vite frontend and FastAPI/TensorFlow backend.

## Add your model
Copy `quality_model.keras` and `class_names.json` from your existing project into `backend/models/`.
The JSON should contain the same class order used during training, e.g. `["Defective", "Good", "Unknown"]`.

## Check your TensorFlow version
In the environment where you trained the model, run:
`python -c "import tensorflow as tf; print(tf.__version__)"`

The starter pins TensorFlow 2.18.0 and Python 3.12. Test that your model loads with this version. If not, retrain/export with a compatible version or adjust the runtime/dependency versions together.

## Run locally
Backend terminal:
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```
Backend: http://127.0.0.1:8000 and docs: http://127.0.0.1:8000/docs

Frontend terminal:
```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```
Frontend: http://localhost:5173

## Deploy as two Vercel projects from one Git repository
Push this entire folder to GitHub.

Backend project: import the repository in Vercel and set Root Directory to `backend`. Vercel detects FastAPI from `main.py` and `requirements.txt`. Deploy, then test `/health`.

Frontend project: import the same repository as a second Vercel project and set Root Directory to `frontend`. Use Vite. Add environment variable `VITE_API_URL=https://YOUR-BACKEND.vercel.app`, then deploy.

For production, set backend environment variable `ALLOWED_ORIGINS` to your exact frontend URL, e.g. `https://YOUR-FRONTEND.vercel.app`.

## Important limits
- The frontend limits uploads to 4 MB because Vercel Function request bodies are limited to 4.5 MB.
- TensorFlow can make the Python function bundle large. Vercel's standard Python bundle limit is 500 MB; eligible projects may use Large Functions. If deployment fails on bundle size, host the FastAPI backend on a Python container host and keep the frontend on Vercel.
- Counts and history are stored in browser localStorage, so they are per browser/device, not shared across users.
- The Unknown class must be present in training data. Confidence thresholds alone cannot reliably identify all unfamiliar objects.
- This is a learning prototype; validate with a separate representative test set before any real production use.
