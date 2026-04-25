import firebase_admin
from firebase_admin import credentials, firestore, storage
import os
from dotenv import load_dotenv

load_dotenv()

class FirebaseManager:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(FirebaseManager, cls).__new__(cls)
            cls._instance._init_firebase()
        return cls._instance

    def _init_firebase(self):
        cred_path = os.getenv("FIREBASE_SERVICE_ACCOUNT_JSON")
        self.db = None
        self.bucket = None
        
        if cred_path and os.path.exists(cred_path):
            try:
                cred = credentials.Certificate(cred_path)
                firebase_admin.initialize_app(cred, {
                    'storageBucket': os.getenv("FIREBASE_STORAGE_BUCKET")
                })
                self.db = firestore.client()
                self.bucket = storage.bucket()
                print("Firebase initialized successfully.")
            except Exception as e:
                print(f"Error initializing Firebase: {e}. Running in Demo Mode.")
        else:
            print("Warning: Firebase credentials not found. Running in Demo Mode.")

    def save_gold_bar(self, gold_bar_id, data):
        if self.db:
            self.db.collection('gold_bars').document(gold_bar_id).set(data)
        else:
            print(f"[Demo Mode] Would save gold bar: {gold_bar_id}")

    def log_verification(self, log_data):
        if self.db:
            self.db.collection('logs').add(log_data)
        else:
            print(f"[Demo Mode] Verification log: {log_data}")

    def upload_image(self, image_bytes, filename):
        if self.bucket:
            try:
                blob = self.bucket.blob(f"gold_bars/{filename}")
                blob.upload_from_string(image_bytes, content_type='image/jpeg')
                return blob.public_url
            except Exception as e:
                print(f"Upload error: {e}")
                return "error_url"
        return "demo_image_url"
