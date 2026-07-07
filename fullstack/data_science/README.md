# InternHub — Data Science Module

## Setup

```bash
cd data_science
pip install -r requirements.txt
```

## Train ML Models (run once, or after new data)

```bash
python train_model.py
```

This will:
- Fetch live data from MongoDB Atlas
- Train a **RandomForestClassifier** for approval prediction
- Train a **LinearRegression** model for growth forecasting
- Save models to `models/approval_model.pkl` and `models/trend_model.pkl`
- Export CSV datasets to `datasets/`

## Start Flask API Server

```bash
python app.py
```

Server runs on **http://localhost:5000**

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/ds/health` | Health check + model status |
| GET | `/api/ds/analytics/summary` | KPI summary (totals, rates) |
| GET | `/api/ds/analytics/trends` | Monthly application trend |
| GET | `/api/ds/analytics/departments` | Department-wise participation |
| GET | `/api/ds/analytics/companies?limit=8` | Top companies |
| GET | `/api/ds/analytics/skills?limit=12` | Most requested skills |
| GET | `/api/ds/analytics/hackathons` | Hackathon stats |
| GET | `/api/ds/analytics/year-wise` | Year-wise breakdown |
| POST | `/api/ds/predict/approval` | ML approval probability |
| GET | `/api/ds/predict/growth` | Growth forecast (next 3 months) |
| GET | `/api/ds/recommendations` | Trending roles + recommended items |
| GET | `/api/ds/visualize/report` | Matplotlib 4-panel chart (base64 PNG) |
| GET | `/api/ds/visualize/skills-chart` | Skills bar chart (base64 PNG) |

## Predict Approval (POST body)

```json
{
  "year": "III",
  "company": "Google",
  "role": "Machine Learning Intern",
  "department": "Computer Science"
}
```

## Full Stack Startup Order

1. Start MongoDB Atlas (cloud — always on)
2. Start Spring Boot: `cd backend && mvn spring-boot:run`
3. Train models: `cd data_science && python train_model.py`
4. Start Flask: `cd data_science && python app.py`
5. Start React: `cd frontend && npm run dev`
6. Open: http://localhost:5173 → AI Data Science (sidebar)
