import pandas as pd
import json

print("Loading NVD raw JSON...")

with open("nvd_raw.json") as f:
    data = json.load(f)

records = []

for item in data.get("vulnerabilities", []):
    cve = item.get("cve", {})
    metrics = cve.get("metrics", {})
    risk_score = None

    if "cvssMetricV31" in metrics:
        risk_score = metrics["cvssMetricV31"][0]["cvssData"]["baseScore"]
    elif "cvssMetricV30" in metrics:
        risk_score = metrics["cvssMetricV30"][0]["cvssData"]["baseScore"]

    if risk_score is None:
        continue

    records.append({
        "cve_id": cve["id"],
        "base_score": risk_score
    })

df = pd.DataFrame(records)

df["patch_priority"] = df["base_score"].apply(lambda x: 1 if x >= 7 else 0)

df.to_csv("cve_dataset.csv", index=False)

print("Dataset created: cve_dataset.csv")
