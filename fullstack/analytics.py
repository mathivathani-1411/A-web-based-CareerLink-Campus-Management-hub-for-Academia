"""
InternHub Portal — Python Module Implementation
================================================
Covers all project modules:
  1. MongoDB Atlas Connection
  2. User Module     (CRUD)
  3. Internship Module (CRUD)
  4. Application Module (CRUD + file path)
  5. Hackathon Module  (CRUD)
  6. Analytics Module  (aggregation pipelines)
  7. REST API Client   (calls Spring Boot backend)
  8. Data Seeder       (insert sample data)
  9. Report Generator  (console analytics report)

Requirements:
    pip install pymongo requests tabulate python-dotenv
"""

import os
import json
import requests
from datetime import date, datetime
from tabulate import tabulate
from pymongo import MongoClient, ASCENDING, DESCENDING
from pymongo.errors import DuplicateKeyError

# ═══════════════════════════════════════════════════════════════
# 1. CONFIGURATION
# ═══════════════════════════════════════════════════════════════

MONGO_URI = (
    "mongodb+srv://mathivathanim2024aiml_db_user:Mathi2006"
    "@cluster0.8ckusfj.mongodb.net/internhub"
    "?retryWrites=true&w=majority&appName=Cluster0"
)
DB_NAME   = "internhub"
API_BASE  = "http://localhost:8081/api"


# ═══════════════════════════════════════════════════════════════
# 2. DATABASE CONNECTION
# ═══════════════════════════════════════════════════════════════

class Database:
    """Singleton MongoDB connection manager."""

    _client = None
    _db     = None

    @classmethod
    def connect(cls):
        if cls._client is None:
            cls._client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
            cls._db     = cls._client[DB_NAME]
            print(f"✅ Connected to MongoDB Atlas — database: '{DB_NAME}'")
        return cls._db

    @classmethod
    def get_collection(cls, name):
        return cls.connect()[name]

    @classmethod
    def close(cls):
        if cls._client:
            cls._client.close()
            print("🔌 MongoDB connection closed.")


# ═══════════════════════════════════════════════════════════════
# 3. USER MODULE
# ═══════════════════════════════════════════════════════════════

class UserModule:
    """CRUD operations for the users collection."""

    def __init__(self):
        self.col = Database.get_collection("users")
        # Ensure unique index on email
        self.col.create_index([("email", ASCENDING)], unique=True)

    def create_user(self, name, email, password, role,
                    register_number=None, department=None,
                    year=None, designation=None, skills=None):
        """Insert a new user document."""
        doc = {
            "name":           name,
            "email":          email,
            "password":       password,
            "role":           role.upper(),          # STUDENT | FACULTY
            "registerNumber": register_number,
            "department":     department,
            "year":           year,
            "designation":    designation,
            "skills":         skills,
            "avatar":         None,
            "createdAt":      datetime.utcnow(),
        }
        try:
            result = self.col.insert_one(doc)
            print(f"  ✔ User created: {name} ({role}) — id: {result.inserted_id}")
            return str(result.inserted_id)
        except DuplicateKeyError:
            print(f"  ⚠ User already exists: {email}")
            return None

    def get_all_users(self):
        return list(self.col.find({}, {"password": 0}))

    def get_user_by_email(self, email):
        return self.col.find_one({"email": email}, {"password": 0})

    def get_students(self):
        return list(self.col.find({"role": "STUDENT"}, {"password": 0}))

    def get_faculty(self):
        return list(self.col.find({"role": "FACULTY"}, {"password": 0}))

    def update_user(self, email, updates):
        result = self.col.update_one({"email": email}, {"$set": updates})
        print(f"  ✔ Updated {result.modified_count} user(s) with email: {email}")

    def delete_user(self, email):
        result = self.col.delete_one({"email": email})
        print(f"  ✔ Deleted {result.deleted_count} user(s) with email: {email}")

    def authenticate(self, email, password):
        """Simple credential check (plain text — demo only)."""
        user = self.col.find_one({"email": email, "password": password})
        if user:
            print(f"  ✔ Login successful: {user['name']} ({user['role']})")
            return user
        print("  ✗ Invalid credentials.")
        return None


# ═══════════════════════════════════════════════════════════════
# 4. INTERNSHIP MODULE
# ═══════════════════════════════════════════════════════════════

class InternshipModule:
    """CRUD operations for the internships collection."""

    def __init__(self):
        self.col = Database.get_collection("internships")
        self.col.create_index([("eligibleYear", ASCENDING)])
        self.col.create_index([("company",      ASCENDING)])

    def create_internship(self, company, role, description, skills,
                           duration, eligible_year, link, posted_by,
                           color_idx=0):
        doc = {
            "company":      company,
            "role":         role,
            "description":  description,
            "skills":       skills,          # comma-separated string
            "duration":     duration,
            "eligibleYear": eligible_year,
            "link":         link,
            "postedBy":     posted_by,
            "postedDate":   date.today().isoformat(),
            "colorIdx":     color_idx,
        }
        result = self.col.insert_one(doc)
        print(f"  ✔ Internship created: {company} — {role}")
        return str(result.inserted_id)

    def get_all(self):
        return list(self.col.find({}))

    def get_by_year(self, year):
        return list(self.col.find({"eligibleYear": year}))

    def get_by_company(self, company):
        return list(self.col.find(
            {"company": {"$regex": company, "$options": "i"}}))

    def update_internship(self, internship_id, updates):
        from bson import ObjectId
        result = self.col.update_one(
            {"_id": ObjectId(internship_id)}, {"$set": updates})
        print(f"  ✔ Updated {result.modified_count} internship(s).")

    def delete_internship(self, internship_id):
        from bson import ObjectId
        result = self.col.delete_one({"_id": ObjectId(internship_id)})
        print(f"  ✔ Deleted {result.deleted_count} internship(s).")


# ═══════════════════════════════════════════════════════════════
# 5. APPLICATION MODULE
# ═══════════════════════════════════════════════════════════════

class ApplicationModule:
    """CRUD operations for the applications collection."""

    VALID_STATUSES = {"PENDING", "APPROVED", "REJECTED"}

    def __init__(self):
        self.col = Database.get_collection("applications")
        self.col.create_index([("status",      ASCENDING)])
        self.col.create_index([("year",        ASCENDING)])
        self.col.create_index([("studentName", ASCENDING)])

    def create_application(self, student_name, register_number,
                            year, company, role,
                            screenshot_path=None,
                            user_id=None, internship_id=None):
        doc = {
            "studentName":    student_name,
            "registerNumber": register_number,
            "year":           year,
            "company":        company,
            "role":           role,
            "screenshotPath": screenshot_path,
            "status":         "PENDING",
            "applicationDate":date.today().isoformat(),
            "userId":         user_id,
            "internshipId":   internship_id,
        }
        result = self.col.insert_one(doc)
        print(f"  ✔ Application created: {student_name} → {company} ({role})")
        return str(result.inserted_id)

    def get_all(self):
        return list(self.col.find({}))

    def get_by_student(self, student_name):
        return list(self.col.find({"studentName": student_name}))

    def get_by_status(self, status):
        return list(self.col.find({"status": status.upper()}))

    def get_by_year(self, year):
        return list(self.col.find({"year": year}))

    def update_status(self, application_id, new_status):
        from bson import ObjectId
        if new_status.upper() not in self.VALID_STATUSES:
            raise ValueError(f"Invalid status: {new_status}")
        result = self.col.update_one(
            {"_id": ObjectId(application_id)},
            {"$set": {"status": new_status.upper()}}
        )
        print(f"  ✔ Status updated to '{new_status}' for id: {application_id}")
        return result.modified_count

    def delete_application(self, application_id):
        from bson import ObjectId
        result = self.col.delete_one({"_id": ObjectId(application_id)})
        print(f"  ✔ Deleted {result.deleted_count} application(s).")


# ═══════════════════════════════════════════════════════════════
# 6. HACKATHON MODULE
# ═══════════════════════════════════════════════════════════════

class HackathonModule:
    """CRUD operations for the hackathons collection."""

    def __init__(self):
        self.col = Database.get_collection("hackathons")
        self.col.create_index([("eligibleYear", ASCENDING)])

    def create_hackathon(self, title, organizer, description,
                          skills_required, start_date, end_date,
                          registration_link, eligible_year, posted_by):
        doc = {
            "title":            title,
            "organizer":        organizer,
            "description":      description,
            "skillsRequired":   skills_required,
            "startDate":        start_date,
            "endDate":          end_date,
            "registrationLink": registration_link,
            "eligibleYear":     eligible_year,
            "postedBy":         posted_by,
            "postedDate":       date.today().isoformat(),
        }
        result = self.col.insert_one(doc)
        print(f"  ✔ Hackathon created: {title}")
        return str(result.inserted_id)

    def get_all(self):
        return list(self.col.find({}))

    def get_by_year(self, year):
        return list(self.col.find({"eligibleYear": year}))

    def get_by_faculty(self, faculty_name):
        return list(self.col.find({"postedBy": faculty_name}))


# ═══════════════════════════════════════════════════════════════
# 7. ANALYTICS MODULE  (Aggregation Pipelines)
# ═══════════════════════════════════════════════════════════════

class AnalyticsModule:
    """
    Data science analytics using MongoDB aggregation pipelines.
    Equivalent to SQL subqueries, CTEs, and window functions.
    """

    def __init__(self):
        self.apps = Database.get_collection("applications")

    # ── Summary Statistics ───────────────────────────────────
    def get_summary(self):
        """Total, approved, pending, rejected counts + approval rate."""
        pipeline = [
            {"$group": {
                "_id":      "$status",
                "count":    {"$sum": 1}
            }}
        ]
        results  = list(self.apps.aggregate(pipeline))
        counts   = {r["_id"]: r["count"] for r in results}
        total    = sum(counts.values())
        approved = counts.get("APPROVED", 0)
        pending  = counts.get("PENDING",  0)
        rejected = counts.get("REJECTED", 0)
        rate     = round((approved / total * 100), 1) if total > 0 else 0

        return {
            "totalApplications":    total,
            "approvedApplications": approved,
            "pendingApplications":  pending,
            "rejectedApplications": rejected,
            "approvalRate":         rate,
        }

    # ── Status Distribution ──────────────────────────────────
    def get_status_distribution(self):
        """Frequency distribution by status."""
        pipeline = [
            {"$group": {"_id": "$status", "count": {"$sum": 1}}},
            {"$sort":  {"count": DESCENDING}},
            {"$project": {"status": "$_id", "count": 1, "_id": 0}}
        ]
        return list(self.apps.aggregate(pipeline))

    # ── Year-wise Distribution ───────────────────────────────
    def get_year_distribution(self):
        """Application count grouped by academic year."""
        pipeline = [
            {"$group": {"_id": "$year", "count": {"$sum": 1}}},
            {"$sort":  {"_id": ASCENDING}},
            {"$project": {"year": "$_id", "count": 1, "_id": 0}}
        ]
        raw    = {r["year"]: r["count"] for r in self.apps.aggregate(pipeline)}
        order  = ["I", "II", "III", "IV"]
        return [{"year": f"{y} Year", "count": raw.get(y, 0)} for y in order]

    # ── Top Companies (Subquery equivalent) ──────────────────
    def get_top_companies(self, limit=5):
        """Most applied-to companies — equivalent to SQL subquery."""
        pipeline = [
            {"$group": {"_id": "$company", "applications": {"$sum": 1}}},
            {"$sort":  {"applications": DESCENDING}},
            {"$limit": limit},
            {"$project": {"company": "$_id", "applications": 1, "_id": 0}}
        ]
        return list(self.apps.aggregate(pipeline))

    # ── Applications Per Student (CTE equivalent) ────────────
    def get_applications_per_student(self):
        """
        CTE equivalent:
        WITH student_apps AS (
            SELECT studentName, COUNT(*) AS total
            FROM applications GROUP BY studentName
        )
        SELECT * FROM student_apps ORDER BY total DESC;
        """
        pipeline = [
            {"$group": {
                "_id":   "$studentName",
                "total": {"$sum": 1},
                "year":  {"$first": "$year"}
            }},
            {"$sort": {"total": DESCENDING}},
            {"$project": {
                "studentName": "$_id",
                "year":        1,
                "totalApplications": "$total",
                "_id": 0
            }}
        ]
        return list(self.apps.aggregate(pipeline))

    # ── Student Rankings (Window Function equivalent) ─────────
    def get_student_rankings(self):
        """
        Window function equivalent:
        RANK() OVER (ORDER BY COUNT(*) DESC)
        """
        students = self.get_applications_per_student()
        ranked   = []
        for i, s in enumerate(students, start=1):
            ranked.append({
                "rank":              i,
                "studentName":       s["studentName"],
                "year":              s.get("year", "—"),
                "totalApplications": s["totalApplications"],
            })
        return ranked

    # ── Approval Rate Per Year ────────────────────────────────
    def get_approval_rate_by_year(self):
        """Approval rate broken down by academic year."""
        pipeline = [
            {"$group": {
                "_id":      "$year",
                "total":    {"$sum": 1},
                "approved": {"$sum": {
                    "$cond": [{"$eq": ["$status", "APPROVED"]}, 1, 0]
                }}
            }},
            {"$project": {
                "year":         "$_id",
                "total":        1,
                "approved":     1,
                "approvalRate": {
                    "$round": [
                        {"$multiply": [
                            {"$divide": ["$approved", "$total"]}, 100
                        ]}, 1
                    ]
                },
                "_id": 0
            }},
            {"$sort": {"year": ASCENDING}}
        ]
        return list(self.apps.aggregate(pipeline))

    # ── Monthly Trend ─────────────────────────────────────────
    def get_monthly_trend(self):
        """Application count grouped by month."""
        pipeline = [
            {"$addFields": {
                "monthStr": {"$substr": ["$applicationDate", 0, 7]}
            }},
            {"$group": {
                "_id":   "$monthStr",
                "count": {"$sum": 1}
            }},
            {"$sort":    {"_id": ASCENDING}},
            {"$project": {"month": "$_id", "count": 1, "_id": 0}}
        ]
        return list(self.apps.aggregate(pipeline))


# ═══════════════════════════════════════════════════════════════
# 8. REST API CLIENT  (calls Spring Boot backend)
# ═══════════════════════════════════════════════════════════════

class APIClient:
    """HTTP client for the Spring Boot REST API."""

    def __init__(self, base_url=API_BASE):
        self.base = base_url

    def _get(self, path):
        try:
            r = requests.get(self.base + path, timeout=5)
            r.raise_for_status()
            return r.json()
        except requests.exceptions.ConnectionError:
            print(f"  ⚠ Backend offline — cannot reach {self.base + path}")
            return None

    def _post(self, path, data=None, files=None):
        try:
            if files:
                r = requests.post(self.base + path, data=data,
                                  files=files, timeout=10)
            else:
                r = requests.post(self.base + path, json=data, timeout=5)
            r.raise_for_status()
            return r.json()
        except requests.exceptions.ConnectionError:
            print(f"  ⚠ Backend offline — cannot reach {self.base + path}")
            return None

    def _put(self, path, data):
        try:
            r = requests.put(self.base + path, json=data, timeout=5)
            r.raise_for_status()
            return r.json()
        except requests.exceptions.ConnectionError:
            print(f"  ⚠ Backend offline.")
            return None

    # ── Auth ─────────────────────────────────────────────────
    def login(self, email, password):
        return self._post("/auth/login", {"email": email, "password": password})

    # ── Internships ──────────────────────────────────────────
    def get_internships(self):
        return self._get("/internships")

    def create_internship(self, data):
        return self._post("/internships", data)

    # ── Applications ─────────────────────────────────────────
    def get_applications(self):
        return self._get("/applications")

    def submit_application(self, student_name, register_number,
                            year, company, role, screenshot_path=None):
        data = {
            "studentName":    student_name,
            "registerNumber": register_number,
            "year":           year,
            "company":        company,
            "role":           role,
        }
        files = None
        if screenshot_path and os.path.exists(screenshot_path):
            files = {"screenshot": open(screenshot_path, "rb")}
        return self._post("/applications", data=data, files=files)

    def update_status(self, app_id, status):
        return self._put(f"/applications/{app_id}/status",
                         {"status": status.upper()})

    # ── Analytics ────────────────────────────────────────────
    def get_analytics_summary(self):
        return self._get("/analytics/summary")

    def get_rankings(self):
        return self._get("/analytics/rankings")

    def get_year_wise(self):
        return self._get("/analytics/year-wise")

    # ── Hackathons ───────────────────────────────────────────
    def get_hackathons(self):
        return self._get("/hackathons")


# ═══════════════════════════════════════════════════════════════
# 9. DATA SEEDER
# ═══════════════════════════════════════════════════════════════

class DataSeeder:
    """Seeds sample data into MongoDB for testing."""

    def __init__(self):
        self.users        = UserModule()
        self.internships  = InternshipModule()
        self.applications = ApplicationModule()
        self.hackathons   = HackathonModule()

    def seed_all(self):
        print("\n📦 Seeding sample data...\n")
        self._seed_users()
        self._seed_internships()
        self._seed_hackathons()
        self._seed_applications()
        print("\n✅ Seeding complete.\n")

    def _seed_users(self):
        print("── Users ──")
        self.users.create_user(
            "Arun Kumar", "student@college.edu", "student123",
            "STUDENT", "21CS001", "Computer Science & Engineering",
            "III", skills="Python, React, Machine Learning, SQL"
        )
        self.users.create_user(
            "Priya Devi", "priya@college.edu", "priya123",
            "STUDENT", "22CS045", "Computer Science & Engineering",
            "II", skills="Java, Spring Boot, MySQL"
        )
        self.users.create_user(
            "Dr. Priya Sharma", "faculty@college.edu", "faculty123",
            "FACULTY", department="Computer Science & Engineering",
            designation="Associate Professor"
        )

    def _seed_internships(self):
        print("── Internships ──")
        data = [
            ("Google",    "Machine Learning Intern",
             "Work with Google's AI Research team.",
             "Python, TensorFlow, ML", "3 Months", "III",
             "https://careers.google.com", 0),
            ("Microsoft", "Software Engineering Intern",
             "Join the Azure team.",
             "React, Node.js, Azure", "6 Months", "II",
             "https://careers.microsoft.com", 1),
            ("TCS",       "Cybersecurity Intern",
             "Vulnerability assessment and penetration testing.",
             "Linux, Networking, Python", "3 Months", "III",
             "https://tcs.com/careers", 2),
            ("Zoho",      "UI/UX Design Intern",
             "Design intuitive user interfaces.",
             "Figma, CSS, Prototyping", "3 Months", "I",
             "https://zoho.com/careers", 3),
        ]
        for d in data:
            self.internships.create_internship(
                *d, posted_by="Dr. Priya Sharma")

    def _seed_hackathons(self):
        print("── Hackathons ──")
        self.hackathons.create_hackathon(
            "Smart India Hackathon 2025",
            "Ministry of Education",
            "National level hackathon to solve real-world problems.",
            "Python, AI, Web Development",
            "2025-08-01", "2025-08-03",
            "https://sih.gov.in", "III",
            "Dr. Priya Sharma"
        )

    def _seed_applications(self):
        print("── Applications ──")
        apps = [
            ("Arun Kumar",    "21CS001", "III", "Google",    "Machine Learning Intern",    "APPROVED"),
            ("Arun Kumar",    "21CS001", "III", "Microsoft", "Software Engineering Intern", "PENDING"),
            ("Priya Devi",    "22CS045", "II",  "TCS",       "Cybersecurity Intern",        "REJECTED"),
            ("Priya Devi",    "22CS045", "II",  "Zoho",      "UI/UX Design Intern",         "PENDING"),
        ]
        for a in apps:
            app_id = self.applications.create_application(*a[:5])
            if app_id and a[5] != "PENDING":
                self.applications.update_status(app_id, a[5])


# ═══════════════════════════════════════════════════════════════
# 10. REPORT GENERATOR
# ═══════════════════════════════════════════════════════════════

class ReportGenerator:
    """Prints formatted analytics reports to the console."""

    def __init__(self):
        self.analytics = AnalyticsModule()

    def print_full_report(self):
        print("\n" + "═" * 60)
        print("       InternHub Portal — Analytics Report")
        print("═" * 60)

        self._print_summary()
        self._print_status_distribution()
        self._print_year_distribution()
        self._print_top_companies()
        self._print_applications_per_student()
        self._print_student_rankings()
        self._print_approval_by_year()

        print("\n" + "═" * 60 + "\n")

    def _print_summary(self):
        s = self.analytics.get_summary()
        print("\n📊 Summary Statistics")
        print("-" * 40)
        rows = [
            ["Total Applications",    s["totalApplications"]],
            ["Approved",              s["approvedApplications"]],
            ["Pending",               s["pendingApplications"]],
            ["Rejected",              s["rejectedApplications"]],
            ["Approval Rate (%)",     s["approvalRate"]],
        ]
        print(tabulate(rows, headers=["Metric", "Value"],
                       tablefmt="rounded_outline"))

    def _print_status_distribution(self):
        data = self.analytics.get_status_distribution()
        print("\n📈 Status Distribution")
        print("-" * 40)
        rows = [[d["status"], d["count"]] for d in data]
        print(tabulate(rows, headers=["Status", "Count"],
                       tablefmt="rounded_outline"))

    def _print_year_distribution(self):
        data = self.analytics.get_year_distribution()
        print("\n🎓 Applications by Academic Year")
        print("-" * 40)
        rows = [[d["year"], d["count"]] for d in data]
        print(tabulate(rows, headers=["Year", "Count"],
                       tablefmt="rounded_outline"))

    def _print_top_companies(self):
        data = self.analytics.get_top_companies()
        print("\n🏢 Top Companies Applied (Subquery Equivalent)")
        print("-" * 40)
        rows = [[d["company"], d["applications"]] for d in data]
        print(tabulate(rows, headers=["Company", "Applications"],
                       tablefmt="rounded_outline"))

    def _print_applications_per_student(self):
        data = self.analytics.get_applications_per_student()
        print("\n👤 Applications Per Student (CTE Equivalent)")
        print("-" * 40)
        rows = [[d["studentName"], d.get("year","—"),
                 d["totalApplications"]] for d in data]
        print(tabulate(rows,
                       headers=["Student Name", "Year", "Total Applications"],
                       tablefmt="rounded_outline"))

    def _print_student_rankings(self):
        data = self.analytics.get_student_rankings()
        print("\n🏆 Student Rankings (Window Function Equivalent)")
        print("-" * 40)
        rows = [[d["rank"], d["studentName"], d["year"],
                 d["totalApplications"]] for d in data]
        print(tabulate(rows,
                       headers=["Rank", "Student", "Year", "Applications"],
                       tablefmt="rounded_outline"))

    def _print_approval_by_year(self):
        data = self.analytics.get_approval_rate_by_year()
        print("\n✅ Approval Rate by Year")
        print("-" * 40)
        rows = [[d["year"], d["total"], d["approved"],
                 f"{d['approvalRate']}%"] for d in data]
        print(tabulate(rows,
                       headers=["Year", "Total", "Approved", "Rate"],
                       tablefmt="rounded_outline"))


# ═══════════════════════════════════════════════════════════════
# MAIN — Run all modules
# ═══════════════════════════════════════════════════════════════

if __name__ == "__main__":

    print("\n🚀 InternHub Portal — Python Module Runner\n")

    try:
        # ── Step 1: Connect ──────────────────────────────────
        Database.connect()

        # ── Step 2: Seed data ────────────────────────────────
        seeder = DataSeeder()
        seeder.seed_all()

        # ── Step 3: Analytics report ─────────────────────────
        report = ReportGenerator()
        report.print_full_report()

        # ── Step 4: REST API client demo ─────────────────────
        print("\n🌐 REST API Client Demo (requires backend on :8081)\n")
        client = APIClient()

        summary = client.get_analytics_summary()
        if summary:
            print("  API /analytics/summary →", json.dumps(summary, indent=2))

        rankings = client.get_rankings()
        if rankings:
            print(f"  API /analytics/rankings → {len(rankings)} records")

        internships = client.get_internships()
        if internships:
            print(f"  API /internships → {len(internships)} internships")

    finally:
        Database.close()
