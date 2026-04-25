import cv2
import numpy as np
import torch
import torch.nn as nn
from torchvision import models, transforms
from PIL import Image
import io

class SiameseNetwork(nn.Module):
    def __init__(self, backbone="resnet50"):
        super(SiameseNetwork, self).__init__()
        if backbone == "resnet50":
            self.base = models.resnet50(pretrained=True)
            self.base.fc = nn.Linear(self.base.fc.in_features, 128)
        elif backbone == "efficientnet_b0":
            self.base = models.efficientnet_b0(pretrained=True)
            self.base.classifier[1] = nn.Linear(self.base.classifier[1].in_features, 128)
        else:
            raise ValueError("Unsupported backbone")

    def forward(self, x):
        return self.base(x)

class ImageProcessor:
    @staticmethod
    def preprocess_image(image_bytes):
        # Load image
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        # 1. Glare Reduction (simplified)
        # Using inpainting or simple thresholding/masking can be complex, 
        # for now we'll use a bilateral filter which also helps with noise while preserving edges
        
        # 2. Bilateral Filter (Noise Reduction)
        img = cv2.bilateralFilter(img, 9, 75, 75)
        
        # 3. CLAHE (Contrast Enhancement)
        lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB)
        l, a, b = cv2.split(lab)
        clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8,8))
        cl = clahe.apply(l)
        limg = cv2.merge((cl,a,b))
        img = cv2.cvtColor(limg, cv2.COLOR_LAB2BGR)
        
        # 4. Sharpening
        kernel = np.array([[-1,-1,-1], [-1,9,-1], [-1,-1,-1]])
        img = cv2.filter2D(img, -1, kernel)
        
        # 5. Hybrid Grayscale + RGB
        # We merge the luminance channel with the original RGB for enhanced micro-texture
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        gray_3ch = cv2.merge([gray, gray, gray])
        hybrid = cv2.addWeighted(img, 0.7, gray_3ch, 0.3, 0)
        
        return hybrid

    @staticmethod
    def to_tensor(cv2_img):
        img_rgb = cv2.cvtColor(cv2_img, cv2.COLOR_BGR2RGB)
        pil_img = Image.fromarray(img_rgb)
        
        preprocess = transforms.Compose([
            transforms.Resize((224, 224)),
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
        ])
        
        return preprocess(pil_img).unsqueeze(0)

class AIEngine:
    def __init__(self):
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        self.model = SiameseNetwork(backbone="resnet50").to(self.device)
        self.model.eval()

    def get_embedding(self, image_bytes):
        processed_img = ImageProcessor.preprocess_image(image_bytes)
        tensor = ImageProcessor.to_tensor(processed_img).to(self.device)
        
        with torch.no_grad():
            embedding = self.model(tensor)
        
        return embedding.cpu().numpy().flatten()
