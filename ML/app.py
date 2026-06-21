from flask import Flask, request, jsonify
from flask_cors import CORS
import recommend as rec

app = Flask(__name__)
CORS(app)

# ─── 1. Countries list ────────────────────────────────────────────────────────
@app.route('/countries', methods=['GET'])
def get_countries():
    return jsonify(rec.get_all_countries())

# ─── 2. India States list ────────────────────────────────────────────────────
@app.route('/states', methods=['GET'])
def get_states():
    return jsonify(rec.get_india_states())

# ─── 3. Categories list ──────────────────────────────────────────────────────
@app.route('/categories', methods=['GET'])
def get_categories():
    return jsonify(rec.get_all_categories())

# ─── 4. Non-India: Country + Category ───────────────────────────────────────
# GET /recommend?country=France&category=beach
@app.route('/recommend', methods=['GET'])
def recommend():
    country  = request.args.get('country', '').strip()
    category = request.args.get('category', '').strip()

    if not country:
        return jsonify({"error": "country is required"}), 400

    result = rec.recommend_by_country_and_category(country, category)
    if not result:
        return jsonify({"error": "No places found"}), 404
    return jsonify(result)

# ─── 5. India: State + Category ──────────────────────────────────────────────
# GET /recommend-india?state=Delhi&category=historical
@app.route('/recommend-india', methods=['GET'])
def recommend_india():
    state    = request.args.get('state', '').strip()
    category = request.args.get('category', '').strip()

    if not state:
        return jsonify({"error": "state is required"}), 400

    result = rec.recommend_india_by_state_and_category(state, category)
    if not result:
        return jsonify({"error": "No places found"}), 404
    return jsonify(result)

if __name__ == '__main__':
    app.run(debug=True)