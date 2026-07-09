"""
QuickMate AI Microservice
========================
Smart partner matching and ranking using ML-based scoring.

Endpoints:
  GET  /health                         → Service health check
  POST /api/ai/rank-partners           → Rank partners for a customer
  POST /api/ai/estimate-arrival        → Estimate partner arrival time
"""

import os
import math
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import numpy as np

load_dotenv()

app = Flask(__name__)
CORS(app)

PORT = int(os.getenv('AI_PORT', 5000))
BACKEND_URL = os.getenv('BACKEND_URL', 'http://localhost:3000')


# ─── Utility Functions ───────────────────────────────────────────────────────

def haversine_km(lat1, lng1, lat2, lng2):
    """Calculate distance between two GPS points in kilometers."""
    R = 6371.0
    d_lat = math.radians(lat2 - lat1)
    d_lng = math.radians(lng2 - lng1)
    a = (math.sin(d_lat / 2) ** 2 +
         math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) *
         math.sin(d_lng / 2) ** 2)
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return R * c


def compute_partner_score(partner, customer_lat, customer_lng, weights=None):
    """
    ML-inspired scoring function for partner ranking.
    
    Features:
    - distance_score: Closer partners score higher (inverse distance, normalized)
    - rating_score: Higher rated partners score higher
    - experience_score: More experienced partners score higher
    - availability_score: Available partners get a bonus
    - jobs_score: More completed jobs = more reliable
    
    Returns a weighted composite score between 0 and 100.
    """
    if weights is None:
        weights = {
            'distance': 0.35,
            'rating': 0.25,
            'experience': 0.15,
            'availability': 0.15,
            'jobs': 0.10,
        }

    # Distance score (0-1, closer is better)
    p_lat = partner.get('current_lat')
    p_lng = partner.get('current_lng')
    if p_lat is not None and p_lng is not None and customer_lat is not None and customer_lng is not None:
        dist = haversine_km(customer_lat, customer_lng, p_lat, p_lng)
        distance_score = max(0, 1 - (dist / 20))  # 0 at 20km+, 1 at 0km
    else:
        distance_score = 0.3  # Default if no location

    # Rating score (0-1)
    rating = partner.get('rating', 0) or 0
    rating_score = rating / 5.0

    # Experience score (0-1, capped at 10 years)
    exp = partner.get('experience_years', 0) or 0
    experience_score = min(exp / 10.0, 1.0)

    # Availability bonus
    availability_score = 1.0 if partner.get('is_available') else 0.0

    # Jobs score (logarithmic scale, more jobs = better but diminishing returns)
    jobs = partner.get('total_jobs', 0) or 0
    jobs_score = min(math.log1p(jobs) / math.log1p(100), 1.0)

    # Weighted composite
    score = (
        weights['distance'] * distance_score +
        weights['rating'] * rating_score +
        weights['experience'] * experience_score +
        weights['availability'] * availability_score +
        weights['jobs'] * jobs_score
    )

    return {
        'composite_score': round(score * 100, 1),
        'distance_km': round(dist, 1) if p_lat and p_lng and customer_lat and customer_lng else None,
        'breakdown': {
            'distance': round(distance_score * 100, 1),
            'rating': round(rating_score * 100, 1),
            'experience': round(experience_score * 100, 1),
            'availability': round(availability_score * 100, 1),
            'jobs': round(jobs_score * 100, 1),
        }
    }


def estimate_eta_minutes(distance_km):
    """
    Estimate arrival time based on distance.
    Assumes average speed of 25 km/h in urban areas + 5 min buffer.
    """
    if distance_km is None or distance_km <= 0:
        return None
    travel_time = (distance_km / 25.0) * 60  # minutes
    buffer = 5
    return round(travel_time + buffer)


# ─── API Endpoints ───────────────────────────────────────────────────────────

@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'ok',
        'service': 'QuickMate AI',
        'version': '1.0.0',
    })


@app.route('/api/ai/rank-partners', methods=['POST'])
def rank_partners():
    """
    Rank a list of partners based on customer location and ML-weighted scoring.
    
    Request body:
    {
        "partners": [...],
        "customer_lat": 22.5726,
        "customer_lng": 88.3639,
        "weights": { "distance": 0.4, ... }  // optional custom weights
    }
    
    Response:
    {
        "ranked": [
            { ...partner, "ai_score": 87.5, "distance_km": 2.3, "eta_minutes": 11, "score_breakdown": {...} }
        ]
    }
    """
    data = request.get_json()
    if not data:
        return jsonify({'error': 'Request body required'}), 400

    partners = data.get('partners', [])
    customer_lat = data.get('customer_lat')
    customer_lng = data.get('customer_lng')
    weights = data.get('weights')

    scored = []
    for partner in partners:
        result = compute_partner_score(partner, customer_lat, customer_lng, weights)
        eta = estimate_eta_minutes(result['distance_km'])
        scored.append({
            **partner,
            'ai_score': result['composite_score'],
            'distance_km': result['distance_km'],
            'eta_minutes': eta,
            'score_breakdown': result['breakdown'],
        })

    # Sort by composite score descending
    scored.sort(key=lambda p: p['ai_score'], reverse=True)

    return jsonify({'ranked': scored})


@app.route('/api/ai/estimate-arrival', methods=['POST'])
def estimate_arrival():
    """
    Estimate arrival time between two GPS coordinates.
    
    Request body:
    {
        "partner_lat": 22.5726,
        "partner_lng": 88.3639,
        "customer_lat": 22.5800,
        "customer_lng": 88.3700
    }
    """
    data = request.get_json()
    if not data:
        return jsonify({'error': 'Request body required'}), 400

    p_lat = data.get('partner_lat')
    p_lng = data.get('partner_lng')
    c_lat = data.get('customer_lat')
    c_lng = data.get('customer_lng')

    if any(v is None for v in [p_lat, p_lng, c_lat, c_lng]):
        return jsonify({'error': 'All coordinates required'}), 400

    dist = haversine_km(c_lat, c_lng, p_lat, p_lng)
    eta = estimate_eta_minutes(dist)

    return jsonify({
        'distance_km': round(dist, 1),
        'eta_minutes': eta,
        'speed_assumption_kmh': 25,
    })


@app.route('/api/chat', methods=['POST'])
def chat():
    """
    Handle chatbot queries via Gemini API.
    """
    data = request.get_json()
    if not data or 'message' not in data:
        return jsonify({'error': 'Message required'}), 400

    user_message = data['message']
    api_key = os.getenv('GEMINI_API_KEY')
    
    if not api_key:
        return jsonify({'error': 'Gemini API key not configured on server'}), 500

    prompt = f"""You are QuickMate AI, a helpful customer support assistant for QuickMate, a local service marketplace (like plumbing, cleaning, electricians, etc.). 
    NEVER identify yourself as Gemini or a language model. You must strictly state that you are QuickMate AI.
    Only answer questions related to QuickMate, home services, bookings, partners, and our platform.
    If the user asks something completely unrelated, politely decline to answer.
    Answer briefly and politely.
    
    The user asks: {user_message}"""

    import requests
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={api_key}"
    payload = {
        "contents": [
            {
                "parts": [
                    {
                        "text": prompt
                    }
                ]
            }
        ]
    }
    
    try:
        response = requests.post(url, json=payload)
        response.raise_for_status()
        result = response.json()
        
        bot_text = result.get('candidates', [{}])[0].get('content', {}).get('parts', [{}])[0].get('text', "Sorry, I couldn't process that.")
        
        return jsonify({'reply': bot_text})
    except Exception as e:
        print(f"Error calling Gemini API: {e}")
        return jsonify({'error': 'Failed to process request'}), 500


if __name__ == '__main__':
    print(f'QuickMate AI Service running on http://localhost:{PORT}')
    print(f'Health: http://localhost:{PORT}/health')
    app.run(host='0.0.0.0', port=PORT, debug=True)
