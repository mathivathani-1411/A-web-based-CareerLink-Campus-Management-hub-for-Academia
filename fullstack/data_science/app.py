"""
InternHub Portal — Flask Data Science API
==========================================
Endpoints:
  GET  /api/ds/analytics/summary          KPI summary
  GET  /api/ds/analytics/trends           Monthly application trend
  GET  /api/ds/analytics/departments      Department-wise participation
  GET  /api/ds/analytics/companies        Top companies by applications
  GET  /api/ds/analytics/skills           Most requested skills
  GET  /api/ds/analytics/hackathons       Hackathon participation stats
  GET  /api/ds/analytics/year-wise        Year-wise breakdown
  POST /api/ds/predict/approval           ML approval probability
  GET  /api/ds/predict/growth             ML growth forecast (next 3 months)
  GET  /api/ds/recommendations            Trending roles + recommended internships
  GET  /api/ds/visualize/report           Matplotlib multi-panel chart (base64 PNG)
  GET  /api/ds/visualize/skills-chart     Skills bar chart (base64 PNG)
  GET  /api/ds/health                     Health check

Run:  python app.py
Port: 5000
"""

import os
import io
import base64
import pickle
import warnings
from datetime import datetime, timedelta

import numpy as np
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import seaborn as sns
from flask import Flask, jsonify, request
from flask_cors import CORS
from pymongo import MongoClient

warnings.filterwarnings("ignore")

# ── App Setup ─────────────────────────────────────────────────
app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})

# ── Configuration ─────────────────────────────────────────────
MONGO_URI = (
    "mongodb+srv://mathivathanim2024aiml_db_user:Mathi2006"
    "@cluster0.8ckusfj.mongodb.net/internhub"
    "?retryWrites=true&w=majority&appName=Cluster0"
)
DB_NAME = "internhub"

# ── Matplotlib Style ──────────────────────────────────────────
plt.rcParams.update({
    "figure.facecolor": "#ffffff",
    "axes.facecolor":   "#f8fafc",
    "axes.edgecolor":   "#e2e8f0",
    "axes.labelcolor":  "#475569",
    "xtick.color":      "#64748b",
    "ytick.color":      "#64748b",
    "text.color":       "#1e293b",
    "grid.color":       "#e2e8f0",
    "grid.linestyle":   "--",
    "grid.alpha":       0.7,
    "font.family":      "DejaVu Sans",
})

PALETTE = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6",
           "#06b6d4", "#f97316", "#84cc16", "#ec4899", "#6366f1"]


# ── DB Helper ─────────────────────────────────────────────────
def get_db():
    client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=8000)
    return client[DB_NAME]


# ── Model Loader ──────────────────────────────────────────────
def load_models():
    loaded = {}
    try:
        if os.path.exists("models/approval_model.pkl"):
            with open("models/approval_model.pkl", "rb") as f:
                loaded["approval"] = pickle.load(f)
            print("  ✔ Approval model loaded")
        if os.path.exists("models/trend_model.pkl"):
            with open("models/trend_model.pkl", "rb") as f:
                loaded["trend"] = pickle.load(f)
            print("  ✔ Trend model loaded")
    except Exception as e:
        print(f"  ⚠ Model load error: {e}")
    return loaded


models = load_models()


# ── Utility: fig → base64 PNG ─────────────────────────────────
def fig_to_base64(fig):
    buf = io.BytesIO()
    fig.savefig(buf, format="png", bbox_inches="tight", dpi=120)
    buf.seek(0)
    encoded = base64.b64encode(buf.getvalue()).decode("utf-8")
    plt.close(fig)
    return f"data:image/png;base64,{encoded}"


# ── Utility: safe JSON serialisation ─────────────────────────
def safe(val):
    if isinstance(val, (np.integer,)):
        return int(val)
    if isinstance(val, (np.floating,)):
        return float(val)
    return val


# =============================================================
# ANALYTICS ENDPOINTS
# =============================================================

@app.route("/api/ds/health", methods=["GET"])
def health():
    return jsonify({
        "status": "ok",
        "models": list(models.keys()),
        "timestamp": datetime.utcnow().isoformat()
    })


@app.route("/api/ds/analytics/summary", methods=["GET"])
def get_summary():
    try:
        db = get_db()
        apps = list(db.applications.find())
        df = pd.DataFrame(apps)

        if df.empty:
            return jsonify({
                "totalApplications": 0, "approved": 0,
                "rejected": 0, "pending": 0, "approvalRate": 0,
                "totalInternships": 0, "totalHackathons": 0, "totalStudents": 0
            })

        total = len(df)
        status_col = df["status"].str.upper() if "status" in df.columns else pd.Series(dtype=str)
        approved = int((status_col == "APPROVED").sum())
        rejected = int((status_col == "REJECTED").sum())
        pending  = int((status_col == "PENDING").sum())
        rate     = round(approved / total * 100, 2) if total > 0 else 0

        total_internships = db.internships.count_documents({})
        total_hackathons  = db.hackathons.count_documents({})
        total_students    = db.users.count_documents({"role": "STUDENT"})

        return jsonify({
            "totalApplications": total,
            "approved":          approved,
            "rejected":          rejected,
            "pending":           pending,
            "approvalRate":      rate,
            "totalInternships":  int(total_internships),
            "totalHackathons":   int(total_hackathons),
            "totalStudents":     int(total_students),
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/ds/analytics/trends", methods=["GET"])
def get_trends():
    try:
        db = get_db()
        apps = list(db.applications.find({}, {"applicationDate": 1, "status": 1}))
        df = pd.DataFrame(apps)

        if df.empty:
            return jsonify([])

        df["date"] = pd.to_datetime(df["applicationDate"], errors="coerce")
        df = df.dropna(subset=["date"])
        df["month"] = df["date"].dt.strftime("%b %Y")
        df["sort_key"] = df["date"].dt.to_period("M")

        trend = df.groupby(["month", "sort_key"]).agg(
            count=("date", "count")
        ).reset_index()

        # Approved per month
        if "status" in df.columns:
            approved_df = df[df["status"].str.upper() == "APPROVED"]
            approved_monthly = approved_df.groupby("month").size().reset_index(name="approved")
            trend = trend.merge(approved_monthly, on="month", how="left").fillna(0)
        else:
            trend["approved"] = 0

        trend = trend.sort_values("sort_key").drop(columns=["sort_key"])
        trend["approved"] = trend["approved"].astype(int)

        return jsonify(trend[["month", "count", "approved"]].to_dict(orient="records"))
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/ds/analytics/departments", methods=["GET"])
def get_dept_analytics():
    try:
        db = get_db()
        apps = list(db.applications.find())
        df = pd.DataFrame(apps)

        if df.empty:
            return jsonify([])

        # Enrich with department from users
        users = list(db.users.find({"role": "STUDENT"}, {"name": 1, "department": 1}))
        user_map = {u.get("name", ""): u.get("department", "Unknown") for u in users}

        if "studentDepartment" in df.columns and df["studentDepartment"].notna().any():
            df["department"] = df["studentDepartment"].fillna(
                df["studentName"].map(user_map)
            ).fillna("Unknown")
        else:
            df["department"] = df["studentName"].map(user_map).fillna("Unknown")

        dept_counts = (
            df.groupby("department")
            .agg(count=("department", "count"))
            .reset_index()
            .sort_values("count", ascending=False)
        )

        return jsonify(dept_counts.to_dict(orient="records"))
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/ds/analytics/companies", methods=["GET"])
def get_companies():
    try:
        limit = int(request.args.get("limit", 8))
        db = get_db()
        apps = list(db.applications.find({}, {"company": 1, "status": 1}))
        df = pd.DataFrame(apps)

        if df.empty:
            return jsonify([])

        company_stats = (
            df.groupby("company")
            .agg(
                total=("company", "count"),
                approved=("status", lambda x: (x.str.upper() == "APPROVED").sum()),
            )
            .reset_index()
            .sort_values("total", ascending=False)
            .head(limit)
        )
        company_stats["approvalRate"] = (
            company_stats["approved"] / company_stats["total"] * 100
        ).round(1)

        return jsonify(company_stats.to_dict(orient="records"))
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/ds/analytics/skills", methods=["GET"])
def get_skills():
    try:
        limit = int(request.args.get("limit", 12))
        db = get_db()
        internships = list(db.internships.find({}, {"skills": 1}))

        skill_counts = {}
        for item in internships:
            raw = item.get("skills", "")
            if not raw:
                continue
            for skill in raw.split(","):
                s = skill.strip().lower()
                if s:
                    skill_counts[s] = skill_counts.get(s, 0) + 1

        sorted_skills = sorted(skill_counts.items(), key=lambda x: x[1], reverse=True)[:limit]
        result = [{"skill": k.title(), "count": v} for k, v in sorted_skills]
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/ds/analytics/hackathons", methods=["GET"])
def get_hackathon_stats():
    try:
        db = get_db()
        apps = list(db.applications.find({}, {"company": 1, "role": 1, "hackathon": 1, "status": 1}))
        hackathons = list(db.hackathons.find())

        df_apps = pd.DataFrame(apps)
        df_hack = pd.DataFrame(hackathons)

        if df_hack.empty:
            return jsonify({"hackathons": [], "totalHackathons": 0, "activeHackathons": 0})

        df_hack["_id"] = df_hack["_id"].astype(str)

        # Count hackathon applications
        hack_app_count = 0
        if not df_apps.empty and "hackathon" in df_apps.columns:
            hack_app_count = df_apps["hackathon"].notna().sum()

        # Year distribution of hackathons
        year_dist = {}
        if "eligibleYear" in df_hack.columns:
            year_dist = df_hack["eligibleYear"].value_counts().to_dict()

        return jsonify({
            "totalHackathons":   len(df_hack),
            "hackathonApps":     int(hack_app_count),
            "yearDistribution":  [{"year": k, "count": v} for k, v in year_dist.items()],
            "recentHackathons":  [
                {
                    "title":       h.get("title", ""),
                    "organizer":   h.get("organizer", ""),
                    "eligibleYear": h.get("eligibleYear", "All"),
                }
                for h in hackathons[:5]
            ],
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/ds/analytics/year-wise", methods=["GET"])
def get_year_wise():
    try:
        db = get_db()
        apps = list(db.applications.find({}, {"year": 1, "status": 1}))
        df = pd.DataFrame(apps)

        if df.empty:
            return jsonify([])

        order = ["I", "II", "III", "IV"]
        result = []
        for y in order:
            subset = df[df["year"] == y] if "year" in df.columns else pd.DataFrame()
            total    = len(subset)
            approved = int((subset["status"].str.upper() == "APPROVED").sum()) if not subset.empty and "status" in subset.columns else 0
            result.append({
                "year":     f"{y} Year",
                "total":    total,
                "approved": approved,
                "rate":     round(approved / total * 100, 1) if total > 0 else 0,
            })
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# =============================================================
# ML PREDICTION ENDPOINTS
# =============================================================

@app.route("/api/ds/predict/approval", methods=["POST"])
def predict_approval():
    if "approval" not in models:
        # Fallback: rule-based heuristic when model not trained
        data = request.json or {}
        year = data.get("year", "")
        score = 55.0
        if "III" in year or "IV" in year:
            score += 10
        return jsonify({
            "probability": score,
            "prediction":  "Moderate",
            "note":        "Heuristic estimate — train model for ML predictions",
        })

    data = request.json or {}
    m = models["approval"]
    encoders = m.get("encoders", {})

    try:
        def safe_encode(encoder, value, fallback=0):
            try:
                return int(encoder.transform([str(value)])[0])
            except Exception:
                return fallback

        year_enc = safe_encode(encoders.get("year"), data.get("year", ""))
        comp_enc = safe_encode(encoders.get("company"), data.get("company", ""))
        role_enc = safe_encode(encoders.get("role"), data.get("role", ""))
        dept_enc = safe_encode(encoders.get("department"), data.get("department", ""))

        clf = m["model"]
        proba = clf.predict_proba([[year_enc, comp_enc, role_enc, dept_enc]])[0]

        le_status = encoders.get("status")
        if le_status is not None:
            classes = list(le_status.classes_)
            approved_idx = classes.index("APPROVED") if "APPROVED" in classes else -1
            score = float(proba[approved_idx]) if approved_idx >= 0 else 0.5
        else:
            score = float(max(proba))

        label = "Highly Likely" if score > 0.65 else "Moderate" if score > 0.35 else "Unlikely"
        return jsonify({
            "probability": round(score * 100, 2),
            "prediction":  label,
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 400


@app.route("/api/ds/predict/growth", methods=["GET"])
def predict_growth():
    try:
        db = get_db()
        apps = list(db.applications.find({}, {"applicationDate": 1}))
        df = pd.DataFrame(apps)

        if df.empty:
            return jsonify([])

        df["date"] = pd.to_datetime(df["applicationDate"], errors="coerce")
        df = df.dropna(subset=["date"])
        monthly = df.groupby(df["date"].dt.to_period("M")).size()
        last_idx = len(monthly)

        if "trend" not in models:
            # Fallback: simple average-based forecast
            avg = int(monthly.mean()) if len(monthly) > 0 else 5
            result = []
            for i in range(1, 4):
                future_date = (datetime.now() + timedelta(days=30 * i)).strftime("%b %Y")
                result.append({"month": future_date, "predictedCount": avg + i})
            return jsonify(result)

        trend_payload = models["trend"]
        reg = trend_payload["model"]
        next_indices = np.array([[last_idx], [last_idx + 1], [last_idx + 2]])
        preds = reg.predict(next_indices)

        result = []
        for i, p in enumerate(preds):
            future_date = (datetime.now() + timedelta(days=30 * (i + 1))).strftime("%b %Y")
            result.append({
                "month":          future_date,
                "predictedCount": max(0, int(round(float(p)))),
            })
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# =============================================================
# RECOMMENDATION ENDPOINT
# =============================================================

@app.route("/api/ds/recommendations", methods=["GET"])
def get_recommendations():
    try:
        db = get_db()
        apps = list(db.applications.find({}, {"role": 1, "company": 1, "status": 1}))
        internships = list(db.internships.find())
        hackathons  = list(db.hackathons.find())

        df_apps = pd.DataFrame(apps)

        trending_roles = []
        top_companies  = []
        if not df_apps.empty:
            if "role" in df_apps.columns:
                trending_roles = df_apps["role"].value_counts().head(5).index.tolist()
            if "company" in df_apps.columns:
                top_companies = df_apps["company"].value_counts().head(5).index.tolist()

        # Recommended internships (trending roles first)
        rec_internships = []
        for i in internships:
            i["_id"] = str(i["_id"])
            rec_internships.append(i)
        rec_internships = sorted(
            rec_internships,
            key=lambda x: (x.get("role", "") in trending_roles),
            reverse=True,
        )[:5]

        # Trending hackathons
        rec_hackathons = []
        for h in hackathons[:5]:
            h["_id"] = str(h["_id"])
            rec_hackathons.append(h)

        # Department participation
        users = list(db.users.find({"role": "STUDENT"}, {"department": 1}))
        dept_counts = {}
        for u in users:
            d = u.get("department", "Unknown")
            dept_counts[d] = dept_counts.get(d, 0) + 1
        top_depts = sorted(dept_counts.items(), key=lambda x: x[1], reverse=True)[:5]

        return jsonify({
            "trendingRoles":          trending_roles,
            "topCompanies":           top_companies,
            "recommendedInternships": rec_internships,
            "trendingHackathons":     rec_hackathons,
            "topDepartments":         [{"department": d, "count": c} for d, c in top_depts],
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# =============================================================
# VISUALIZATION ENDPOINTS (Matplotlib → base64 PNG)
# =============================================================

@app.route("/api/ds/visualize/report", methods=["GET"])
def generate_report():
    try:
        db = get_db()
        apps = list(db.applications.find())
        df = pd.DataFrame(apps)

        if df.empty:
            return jsonify({"error": "No data available"}), 400

        fig, axes = plt.subplots(2, 2, figsize=(14, 10))
        fig.suptitle("InternHub — Application Analytics Report", fontsize=16, fontweight="bold", y=1.01)

        # ── Panel 1: Status Distribution (Pie) ────────────────
        ax1 = axes[0, 0]
        if "status" in df.columns:
            status_counts = df["status"].str.upper().value_counts()
            colors_map = {"APPROVED": "#10b981", "PENDING": "#f59e0b", "REJECTED": "#ef4444"}
            colors = [colors_map.get(s, "#94a3b8") for s in status_counts.index]
            wedges, texts, autotexts = ax1.pie(
                status_counts.values,
                labels=status_counts.index,
                autopct="%1.1f%%",
                colors=colors,
                startangle=90,
                pctdistance=0.8,
            )
            for at in autotexts:
                at.set_fontsize(9)
            ax1.set_title("Application Status Distribution", fontweight="bold", pad=12)

        # ── Panel 2: Year-wise Bar ─────────────────────────────
        ax2 = axes[0, 1]
        if "year" in df.columns:
            year_order = ["I", "II", "III", "IV"]
            year_counts = df["year"].value_counts().reindex(year_order, fill_value=0)
            bars = ax2.bar(
                [f"{y} Year" for y in year_order],
                year_counts.values,
                color=PALETTE[:4],
                edgecolor="white",
                linewidth=1.5,
                width=0.6,
            )
            for bar in bars:
                h = bar.get_height()
                if h > 0:
                    ax2.text(
                        bar.get_x() + bar.get_width() / 2,
                        h + 0.1,
                        str(int(h)),
                        ha="center",
                        va="bottom",
                        fontsize=9,
                        fontweight="bold",
                    )
            ax2.set_title("Applications by Academic Year", fontweight="bold", pad=12)
            ax2.set_ylabel("Count")
            ax2.grid(axis="y", alpha=0.5)
            ax2.set_axisbelow(True)

        # ── Panel 3: Monthly Trend (Line) ─────────────────────
        ax3 = axes[1, 0]
        if "applicationDate" in df.columns:
            df["date"] = pd.to_datetime(df["applicationDate"], errors="coerce")
            df_dated = df.dropna(subset=["date"])
            if not df_dated.empty:
                monthly = df_dated.groupby(df_dated["date"].dt.to_period("M")).size()
                x_labels = [str(p) for p in monthly.index]
                ax3.plot(
                    x_labels,
                    monthly.values,
                    marker="o",
                    color="#3b82f6",
                    linewidth=2.5,
                    markersize=6,
                    markerfacecolor="white",
                    markeredgewidth=2,
                )
                ax3.fill_between(x_labels, monthly.values, alpha=0.15, color="#3b82f6")
                ax3.set_title("Monthly Application Trend", fontweight="bold", pad=12)
                ax3.set_ylabel("Applications")
                ax3.tick_params(axis="x", rotation=45)
                ax3.grid(axis="y", alpha=0.5)
                ax3.set_axisbelow(True)

        # ── Panel 4: Top Companies (Horizontal Bar) ───────────
        ax4 = axes[1, 1]
        if "company" in df.columns:
            top_companies = df["company"].value_counts().head(6)
            bars = ax4.barh(
                top_companies.index[::-1],
                top_companies.values[::-1],
                color=PALETTE[:len(top_companies)],
                edgecolor="white",
                linewidth=1.5,
                height=0.6,
            )
            for bar in bars:
                w = bar.get_width()
                if w > 0:
                    ax4.text(
                        w + 0.05,
                        bar.get_y() + bar.get_height() / 2,
                        str(int(w)),
                        va="center",
                        fontsize=9,
                        fontweight="bold",
                    )
            ax4.set_title("Top Companies by Applications", fontweight="bold", pad=12)
            ax4.set_xlabel("Applications")
            ax4.grid(axis="x", alpha=0.5)
            ax4.set_axisbelow(True)

        plt.tight_layout()
        return jsonify({"image": fig_to_base64(fig)})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/ds/visualize/skills-chart", methods=["GET"])
def skills_chart():
    try:
        db = get_db()
        internships = list(db.internships.find({}, {"skills": 1}))

        skill_counts = {}
        for item in internships:
            raw = item.get("skills", "")
            if not raw:
                continue
            for skill in raw.split(","):
                s = skill.strip().lower()
                if s:
                    skill_counts[s] = skill_counts.get(s, 0) + 1

        if not skill_counts:
            return jsonify({"error": "No skill data"}), 400

        top = sorted(skill_counts.items(), key=lambda x: x[1], reverse=True)[:12]
        labels = [k.title() for k, _ in top]
        values = [v for _, v in top]

        fig, ax = plt.subplots(figsize=(12, 6))
        bars = ax.bar(labels, values, color=PALETTE[:len(labels)], edgecolor="white", linewidth=1.5, width=0.7)
        for bar in bars:
            h = bar.get_height()
            ax.text(bar.get_x() + bar.get_width() / 2, h + 0.05, str(int(h)),
                    ha="center", va="bottom", fontsize=9, fontweight="bold")
        ax.set_title("Most Requested Skills in Internships", fontsize=14, fontweight="bold", pad=16)
        ax.set_ylabel("Frequency")
        ax.tick_params(axis="x", rotation=35)
        ax.grid(axis="y", alpha=0.5)
        ax.set_axisbelow(True)
        plt.tight_layout()

        return jsonify({"image": fig_to_base64(fig)})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# =============================================================
# MAIN
# =============================================================

if __name__ == "__main__":
    print("\n🚀 InternHub Data Science API")
    print("   Port  : 5000")
    print("   Models:", list(models.keys()) or ["none — run train_model.py first"])
    print()
    app.run(host="0.0.0.0", port=5000, debug=True)
