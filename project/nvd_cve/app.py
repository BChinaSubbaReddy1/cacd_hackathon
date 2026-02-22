from flask import Flask, jsonify, request
from flask_cors import CORS
import pandas as pd
import joblib
import os

# Internal Imports
from routes.inventory_routes import inventory_bp  
from services.patching_service import generate_patch_script  

app = Flask(__name__)
# Enable CORS for both Java (8080) and React (3000/5173) ports
CORS(app, resources={r"/*": {"origins": "*"}})

# Register Inventory Blueprint
app.register_blueprint(inventory_bp)

# ---- Configuration ----
DATASET_PATH = "cve_dataset.csv"
MODEL_PATH = "cve_patch_model.pkl"

def load_model_and_data():
    """Helper to safely load ML assets"""
    model, df = None, None
    
    if os.path.exists(DATASET_PATH):
        df = pd.read_csv(DATASET_PATH, encoding="utf-8-sig")
        df.columns = df.columns.str.strip().str.lower()
    else:
        print(f"Warning: {DATASET_PATH} missing. API will return empty data.")

    if os.path.exists(MODEL_PATH):
        model = joblib.load(MODEL_PATH)
    else:
        print(f"Warning: {MODEL_PATH} missing. Run train_model.py first.")
        
    return model, df

# Initial Load
model, df = load_model_and_data()

# ---- CVE Vulnerabilities API ----
@app.route("/api/vulnerabilities", methods=["GET"])
def get_vulnerabilities():
    global model, df
    try:
        # Re-check if data exists
        if df is None or df.empty:
            return jsonify({"error": "No CVE data available. Please run fetch scripts."}), 404

        feature_columns = ["base_score"]
        X = df[feature_columns]
        
        # Predict using AI Model if available, else fallback to threshold logic
        if model:
            predictions = model.predict(X)
        else:
            # Fallback: Consider > 7.0 as High Risk if model isn't trained
            predictions = [1 if x >= 7.0 else 0 for x in df["base_score"]]

        results = []
        # enumerate(df.values) ensures we don't hit index errors
        for i, (idx, row) in enumerate(df.iterrows()):
            cvss_val = float(row.get("base_score", 0))
            is_high_risk = predictions[i] == 1
            
            results.append({
                "id": row.get("cve_id", f"CVE-UNKNOWN-{i}"),
                "cvss": cvss_val,
                "risk": "Critical" if cvss_val >= 9.0 else ("High" if is_high_risk else "Medium"),
                "likelihood": "High Probability" if is_high_risk else "Low Probability",
                "patch_priority": "Immediate" if is_high_risk else "Scheduled",
                "attackPath": "External Recon -> Exploit -> Local Privilege Escalation",
                "description": row.get("description", "No description provided.")
            })

        return jsonify(results)
    except Exception as e:
        print(f"Server Error: {str(e)}")
        return jsonify({"error": "Internal Server Error"}), 500

# ---- Generate Patch Script API ----
@app.route("/api/generate_patch", methods=["POST"])
def generate_patch():
    try:
        data = request.json
        if not data:
            return jsonify({"error": "No data provided"}), 400
            
        cve = data.get("cve")
        asset = data.get("asset") or {}
        manual = data.get("manual")
        
        # if no structured info provided but manual text exists, that's acceptable
        if not cve and not asset and not manual:
            return jsonify({"error": "Either CVE, asset information, or manual description required"}), 400

        # Logic is handled in the specialized patching service
        try:
            script = generate_patch_script(cve=cve, asset=asset, manual=manual)
        except Exception as inner_err:
            # unexpected error from patching logic; log and return minimal
            import traceback
            traceback.print_exc()
            script = "#!/bin/bash\necho '[!] Error generating patch script'\n"
        return jsonify({"script": script})
    except Exception as e:
        # log exception full traceback for debugging
        import traceback
        traceback.print_exc()
        return jsonify({"error": "Internal server error"}), 500

@app.route("/")
def home():
    return jsonify({
        "status": "online",
        "service": "Intelligent Exploit & Patch Management API",
        "ml_model_loaded": model is not None,
        "database_records": len(df) if df is not None else 0
    })

if __name__ == "__main__":
    # Ensure Port 5000 is used for the Python Intelligence layer
    app.run(debug=True, port=5000)