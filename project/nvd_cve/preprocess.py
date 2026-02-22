import pandas as pd
import json
import os

def run_preprocess():
    print("Loading CVE JSON...")
    filename = "nvd_cve.json"
    
    if not os.path.exists(filename):
        print(f"Error: {filename} not found.")
        return

    with open(filename, "r") as f:
        data = json.load(f)

    records = []
    # Since nvd_cve.json is a LIST, iterate directly
    for item in data:
        cve_id = item.get("id")
        risk_text = item.get("risk", "Medium")
        
        # Map risk text to numerical scores for AI training
        score_map = {"Critical": 9.5, "High": 7.5, "Medium": 5.0, "Low": 2.5}
        base_score = score_map.get(risk_text, 5.0)

        records.append({
            "cve_id": cve_id,
            "base_score": base_score,
            "patch_priority": 1 if base_score >= 7.0 else 0
        })

    df = pd.DataFrame(records)
    df.to_csv("cve_dataset.csv", index=False)
    print(f"Dataset created: cve_dataset.csv ({len(records)} records)")

if __name__ == "__main__":
    run_preprocess()
