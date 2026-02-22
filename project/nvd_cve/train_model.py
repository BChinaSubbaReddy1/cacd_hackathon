import pandas as pd
from sklearn.ensemble import RandomForestClassifier
import joblib
import os

def train():
    if not os.path.exists("cve_dataset.csv"):
        print("Error: cve_dataset.csv missing. Run preprocess.py first.")
        return

    df = pd.read_csv("cve_dataset.csv")
    X = df[["base_score"]]  # Features
    y = df["patch_priority"] # Target

    print("Training AI Model (Random Forest)...")
    model = RandomForestClassifier(n_estimators=100)
    model.fit(X, y)

    joblib.dump(model, "cve_patch_model.pkl")
    print("Success: Model saved as cve_patch_model.pkl")

if __name__ == "__main__":
    train()