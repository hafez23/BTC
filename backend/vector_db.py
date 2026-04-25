import faiss
import numpy as np
import os

class VectorDB:
    def __init__(self, dimension=128, index_path="data/faiss_index.bin"):
        self.dimension = dimension
        self.index_path = index_path
        if os.path.exists(index_path):
            self.index = faiss.read_index(index_path)
        else:
            self.index = faiss.IndexFlatIP(dimension) # Inner Product for Cosine Similarity (with normalized vectors)
        
        # We need a mapping from FAISS index to gold_bar_id
        self.id_map = [] # In a real app, this should be in a persistent DB like SQLite or Firebase

    def add_embedding(self, embedding, gold_bar_id):
        # Normalize for cosine similarity
        embedding = embedding / np.linalg.norm(embedding)
        embedding = embedding.reshape(1, -1).astype('float32')
        
        self.index.add(embedding)
        self.id_map.append(gold_bar_id)
        self.save()

    def search(self, embedding, top_k=1):
        embedding = embedding / np.linalg.norm(embedding)
        embedding = embedding.reshape(1, -1).astype('float32')
        
        distances, indices = self.index.search(embedding, top_k)
        
        results = []
        for i in range(len(indices[0])):
            idx = indices[0][i]
            if idx != -1:
                results.append({
                    "gold_bar_id": self.id_map[idx],
                    "score": float(distances[0][i])
                })
        
        return results

    def save(self):
        faiss.write_index(self.index, self.index_path)
        # In a real app, save id_map to a file or DB
