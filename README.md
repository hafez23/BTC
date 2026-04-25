# BTC DNA Verification System

A production-grade web application for verifying BTC gold bars using micro-texture visual fingerprinting.

## 🎯 Core Features
- **Micro-texture Fingerprinting**: Siamese Neural Network (ResNet50) for extracting unique 128D embeddings from gold bar surfaces.
- **Smart Camera Guidance**: Real-time feedback (Move closer, Hold steady) with auto-capture logic.
- **Macro-level Capture**: Optimized for 5-15cm range with zoom and autofocus support.
- **Secure Matching**: FAISS vector database for ultra-fast cosine similarity search.
- **Cloud Integration**: Firebase for persistent storage and verification logging.

## 🚀 Tech Stack
- **Frontend**: React, Tailwind CSS, Framer Motion, Axios.
- **Backend**: FastAPI, PyTorch, OpenCV, FAISS.
- **Database**: Firebase (Firestore & Storage).

## 🛠️ Setup Instructions

### Backend Setup
1. Navigate to `backend/`
2. Create a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # Windows: venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Setup Firebase:
   - Download your service account JSON from Firebase Console.
   - Set the path in `.env` as `FIREBASE_SERVICE_ACCOUNT_JSON`.
5. Run the server:
   ```bash
   python main.py
   ```

### Frontend Setup
1. Navigate to `frontend/`
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

## 🤖 AI Model Architecture
- **Backbone**: ResNet50 (pre-trained on ImageNet).
- **Output Layer**: 128-dimensional dense layer with L2 normalization.
- **Preprocessing**:
  - CLAHE for contrast enhancement.
  - Bilateral filtering for noise reduction.
  - Sharpening filter for micro-texture clarity.

## 🔍 Verification Thresholds
- **≥ 0.92**: Verified (Authentic)
- **0.85 – 0.92**: Uncertain
- **< 0.85**: Not Authentic (Possible Counterfeit)
