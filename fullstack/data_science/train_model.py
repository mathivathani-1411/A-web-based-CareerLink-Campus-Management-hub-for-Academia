"""
InternHub Portal — ML Model Training Script
============================================
Trains two models from live MongoDB data:
  1. RandomForestClassifier  → approval probability prediction
  2. LinearRegression        → monthly application growth forecast

Run:  python train_model.py
Output: models/approval_model.pkl
        models/trend_model.pkl
"""

import os
import pickle
import numpy as np
import pandas as pd
from pymongo import MongoClient
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import accuracy_score, classification_report

# ── Configuration ─────────────────────────────────────────────
MONGO_URI = (
    "mongodb+srv://mathivathanim2024aiml_db_user:Mathi2006"
    "@cluster0.8ckusfj.mongodb.net/internhub"
    "?retryWrites=true&w=majority&appName=Cluster0"
)
DB_NAME = "internhub"


# ── 1. Data Fetch ─────────────────────────────────────────────
def fetch_data():
    print("🔌 Connecting to MongoDB Atlas...")
    client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=8000)
    db = client[DB_NAME]

    apps = list(db.applications.find())
    internships = list(db.internships.find())
    users = list(db.users.find({"role": "STUDENT"}, {"password": 0}))
    hackathons = list(db.hackathons.find())

    print(f"  ✔ Applications : {len(apps)}")
    print(f"  ✔ Internships  : {len(internships)}")
    print(f"  ✔ Users        : {len(users)}")
    print(f"  ✔ Hackathons   : {len(hackathons)}")

    client.close()
    return apps, internships, users, hackathons


# ── 2. Approval Prediction Model ──────────────────────────────
def train_approval_model(apps, users):
    print("\n📊 Training Approval Prediction Model (RandomForest)...")

    df = pd.DataFrame(apps)
    if df.empty or "status" not in df.columns:
        print("  ⚠ No application data — skipping approval model.")
        return

    # Enrich with department from users collection
    user_map = {u.get("name", ""): u.get("department", "Unknown") for u in users}
    df["department"] = df["studentName"].map(user_map).fillna("Unknown")

    # Select features
    cols = ["year", "company", "role", "department", "status"]
    df = df[cols].dropna(subset=["status"])
    df = df.fillna("Unknown")

    # Encode
    encoders = {}
    for col in ["year", "company", "role", "department"]:
        le = LabelEncoder()
        df[col + "_enc"] = le.fit_transform(df[col].astype(str))
        encoders[col] = le

    le_status = LabelEncoder()
    df["target"] = le_status.fit_transform(df["status"].astype(str))
    encoders["status"] = le_status

    X = df[["year_enc", "company_enc", "role_enc", "department_enc"]]
    y = df["target"]

    if len(X) < 5:
        print("  ⚠ Not enough samples to train (need ≥ 5). Skipping.")
        return

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y if len(y.unique()) > 1 else None
    )

    model = RandomForestClassifier(
        n_estimators=200,
        max_depth=8,
        min_samples_split=2,
        random_state=42,
        class_weight="balanced",
    )
    model.fit(X_train, y_train)

    if len(X_test) > 0:
        y_pred = model.predict(X_test)
        acc = accuracy_score(y_test, y_pred)
        print(f"  ✔ Accuracy: {acc:.2%}")
        print(classification_report(y_test, y_pred, target_names=le_status.classes_, zero_division=0))

    os.makedirs("models", exist_ok=True)
    payload = {"model": model, "encoders": encoders}
    with open("models/approval_model.pkl", "wb") as f:
        pickle.dump(payload, f)
    print("  ✔ Saved → models/approval_model.pkl")


# ── 3. Growth Trend Model ─────────────────────────────────────
def train_trend_model(apps):
    print("\n📈 Training Growth Trend Model (LinearRegression)...")

    df = pd.DataFrame(apps)
    if df.empty or "applicationDate" not in df.columns:
        print("  ⚠ No date data — skipping trend model.")
        return

    df["applicationDate"] = pd.to_datetime(df["applicationDate"], errors="coerce")
    df = df.dropna(subset=["applicationDate"])

    if df.empty:
        print("  ⚠ No valid dates found.")
        return

    df["month_period"] = df["applicationDate"].dt.to_period("M")
    trend = df.groupby("month_period").size().reset_index(name="count")
    trend["month_index"] = np.arange(len(trend))

    X = trend[["month_index"]]
    y = trend["count"]

    model = LinearRegression()
    model.fit(X, y)

    os.makedirs("models", exist_ok=True)
    payload = {
        "model": model,
        "last_index": int(trend["month_index"].max()),
        "last_period": str(trend["month_period"].max()),
    }
    with open("models/trend_model.pkl", "wb") as f:
        pickle.dump(payload, f)
    print(f"  ✔ Trained on {len(trend)} months of data.")
    print(f"  ✔ Slope: {model.coef_[0]:.2f} applications/month")
    print("  ✔ Saved → models/trend_model.pkl")


# ── 4. Export CSV Datasets ────────────────────────────────────
def export_csv(apps, internships, users, hackathons):
    print("\n📁 Exporting CSV datasets...")
    os.makedirs("datasets", exist_ok=True)

    if apps:
        df = pd.DataFrame(apps)
        df["_id"] = df["_id"].astype(str)
        df.to_csv("datasets/applications.csv", index=False)
        print(f"  ✔ datasets/applications.csv ({len(df)} rows)")

    if internships:
        df = pd.DataFrame(internships)
        df["_id"] = df["_id"].astype(str)
        df.to_csv("datasets/internships.csv", index=False)
        print(f"  ✔ datasets/internships.csv ({len(df)} rows)")

    if users:
        df = pd.DataFrame(users)
        df["_id"] = df["_id"].astype(str)
        df.drop(columns=["password"], errors="ignore", inplace=True)
        df.to_csv("datasets/users.csv", index=False)
        print(f"  ✔ datasets/users.csv ({len(df)} rows)")

    if hackathons:
        df = pd.DataFrame(hackathons)
        df["_id"] = df["_id"].astype(str)
        df.to_csv("datasets/hackathons.csv", index=False)
        print(f"  ✔ datasets/hackathons.csv ({len(df)} rows)")


# ── Main ──────────────────────────────────────────────────────
if __name__ == "__main__":
    print("\n🚀 InternHub ML Training Pipeline\n" + "=" * 45)
    try:
        apps, internships, users, hackathons = fetch_data()
        train_approval_model(apps, users)
        train_trend_model(apps)
        export_csv(apps, internships, users, hackathons)
        print("\n✅ Training complete.\n")
    except Exception as e:
        print(f"\n❌ Error: {e}")
        raise
