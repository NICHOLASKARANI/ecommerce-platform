import pandas as pd
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.preprocessing import StandardScaler
import tensorflow as tf
from django.core.cache import cache
import redis

class RecommendationEngine:
    def __init__(self):
        self.redis_client = redis.Redis(host='localhost', port=6379)
        self.model = self.load_model()
    
    def load_model(self):
        # Load pre-trained model
        model = tf.keras.models.load_model('models/recommendation_model.h5')
        return model
    
    def get_user_recommendations(self, user_id, limit=20):
        # Check cache first
        cache_key = f"recs_{user_id}"
        cached = self.redis_client.get(cache_key)
        if cached:
            return eval(cached)
        
        # Collaborative filtering
        user_history = self.get_user_purchase_history(user_id)
        similar_users = self.find_similar_users(user_id)
        recommendations = self.generate_recommendations(user_history, similar_users)
        
        # Cache for 1 hour
        self.redis_client.setex(cache_key, 3600, str(recommendations))
        
        return recommendations[:limit]
    
    def get_product_similarity(self, product_id):
        # Content-based filtering
        product_features = self.extract_product_features(product_id)
        all_products = self.get_all_products()
        
        similarities = cosine_similarity([product_features], all_products)
        similar_indices = similarities.argsort()[0][::-1][1:11]
        
        return similar_indices
    
    def hybrid_recommendations(self, user_id, product_id=None):
        # Combine collaborative + content-based
        collab_recs = self.get_user_recommendations(user_id)
        content_recs = self.get_product_similarity(product_id) if product_id else []
        
        # Merge and deduplicate
        hybrid = list(dict.fromkeys(collab_recs + content_recs))
        return hybrid