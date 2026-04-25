from fastapi import FastAPI, UploadFile, File, HTTPException, Depends, Form
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import os
from dotenv import load_dotenv
import time

from ai_engine import AIEngine
from vector_db import VectorDB
from firebase_config import FirebaseManager

load_dotenv()

app = FastAPI(title="BTC DNA Verification System")

# Initialize components
ai_engine = AIEngine()
vector_db = VectorDB()
firebase = FirebaseManager()

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "BTC DNA Verification API is running"}

@app.post("/enroll")
async def enroll(
    file: UploadFile = File(...), 
    gold_bar_id: str = Form(...),
    admin_key: str = Form(...)
):
    # Secure enrollment with a simple key
    if admin_key != os.getenv("ADMIN_SECRET_KEY", "admin123"):
        raise HTTPException(status_code=403, detail="Unauthorized: Invalid Admin Key")
        
    try:
        image_bytes = await file.read()
        
        # 1. Get embedding
        embedding = ai_engine.get_embedding(image_bytes)
        
        # 2. Store in Vector DB
        vector_db.add_embedding(embedding, gold_bar_id)
        
        # 3. Upload image to Storage
        image_url = firebase.upload_image(image_bytes, f"{gold_bar_id}.jpg")
        
        # 4. Save metadata to Firestore
        firebase.save_gold_bar(gold_bar_id, {
            "gold_bar_id": gold_bar_id,
            "image_url": image_url,
            "created_at": time.time(),
            "embedding_version": "v1"
        })
        
        return {"status": "success", "message": f"Gold bar {gold_bar_id} enrolled successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/verify")
async def verify(file: UploadFile = File(...)):
    try:
        image_bytes = await file.read()
        
        # 1. Get embedding
        embedding = ai_engine.get_embedding(image_bytes)
        
        # 2. Search in Vector DB
        results = vector_db.search(embedding, top_k=1)
        
        if not results:
            return {"status": "success", "result": "Not Authentic", "confidence": 0.0}
        
        top_match = results[0]
        score = top_match["score"]
        
        # Thresholds
        # ≥ 0.92 → Verified
        # 0.85–0.92 → Uncertain
        # < 0.85 → Not Authentic
        
        status = "Not Authentic"
        if score >= 0.92:
            status = "Verified"
        elif score >= 0.85:
            status = "Uncertain"
            
        # Log verification
        firebase.log_verification({
            "timestamp": time.time(),
            "result": status,
            "confidence": score,
            "matched_id": top_match["gold_bar_id"]
        })
        
        return {
            "status": "success", 
            "result": status, 
            "confidence": score,
            "gold_bar_id": top_match["gold_bar_id"] if score >= 0.85 else None
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
