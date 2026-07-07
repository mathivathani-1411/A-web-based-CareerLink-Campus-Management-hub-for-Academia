# InternHub Portal - Spring Boot Backend

## Overview
Backend REST API for InternHub AI Internship Portal built with Spring Boot, JPA, and H2 Database.

## Technology Stack
- **Java**: 17
- **Spring Boot**: 3.2.0
- **Database**: H2 (In-Memory)
- **Build Tool**: Maven
- **ORM**: JPA/Hibernate

## Project Structure
```
backend/
├── src/main/java/com/internhub/portal/
│   ├── InternHubApplication.java
│   ├── entity/
│   │   ├── User.java
│   │   ├── Internship.java
│   │   └── Application.java
│   ├── repository/
│   │   ├── UserRepository.java
│   │   ├── InternshipRepository.java
│   │   └── ApplicationRepository.java
│   ├── service/
│   │   ├── UserService.java
│   │   ├── InternshipService.java
│   │   └── ApplicationService.java
│   ├── controller/
│   │   ├── UserController.java
│   │   ├── InternshipController.java
│   │   └── ApplicationController.java
│   └── config/
│       ├── CorsConfig.java
│       └── DataInitializer.java
└── src/main/resources/
    └── application.properties
```

## Setup Instructions

### Prerequisites
- Java 17 or higher
- Maven 3.6+

### Installation

1. Navigate to backend directory:
```bash
cd backend
```

2. Build the project:
```bash
mvn clean install
```

3. Run the application:
```bash
mvn spring-boot:run
```

The server will start on `http://localhost:8080`

## API Endpoints

### User APIs

#### Get All Users
```
GET /api/users
```

#### Get User by ID
```
GET /api/users/{id}
```

#### Get User by Email
```
GET /api/users/email/{email}
```

#### Create User
```
POST /api/users
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "STUDENT",
  "registerNumber": "21CS001",
  "phone": "9876543210",
  "department": "Computer Science",
  "year": "III",
  "skills": "Python,Java,React"
}
```

#### Update User
```
PUT /api/users/{id}
Content-Type: application/json

{
  "name": "John Doe Updated",
  "phone": "9876543211",
  ...
}
```

#### Delete User
```
DELETE /api/users/{id}
```

#### Login
```
POST /api/users/login
Content-Type: application/json

{
  "email": "student@college.edu",
  "password": "student123"
}
```

### Internship APIs

#### Get All Internships
```
GET /api/internships
```

#### Get Internship by ID
```
GET /api/internships/{id}
```

#### Get Internships by Posted By
```
GET /api/internships/posted-by/{postedBy}
```

#### Get Internships by Year
```
GET /api/internships/year/{year}
```

#### Search Internships
```
GET /api/internships/search?query=google
```

#### Create Internship
```
POST /api/internships
Content-Type: application/json

{
  "company": "Google",
  "role": "Software Engineer Intern",
  "description": "Work on cutting-edge projects",
  "duration": "3 Months",
  "eligibleYear": "III",
  "skills": "Python,Java,SQL",
  "link": "https://google.com/careers",
  "postedBy": "Dr. Priya Sharma",
  "colorIdx": 0
}
```

#### Update Internship
```
PUT /api/internships/{id}
```

#### Delete Internship
```
DELETE /api/internships/{id}
```

### Application APIs

#### Get All Applications
```
GET /api/applications
```

#### Get Application by ID
```
GET /api/applications/{id}
```

#### Get Applications by Student
```
GET /api/applications/student/{studentName}
```

#### Get Applications by Status
```
GET /api/applications/status/{status}
```
Status values: PENDING, APPROVED, REJECTED

#### Get Applications by Year
```
GET /api/applications/year/{year}
```

#### Get Application Statistics
```
GET /api/applications/stats
```

#### Create Application
```
POST /api/applications
Content-Type: application/json

{
  "studentName": "Arun Kumar",
  "registerNumber": "21CS001",
  "year": "III Year",
  "company": "Google",
  "role": "Software Engineer Intern",
  "screenshotName": "proof.png"
}
```

#### Update Application Status
```
PUT /api/applications/{id}/status
Content-Type: application/json

{
  "status": "APPROVED"
}
```

#### Delete Application
```
DELETE /api/applications/{id}
```

## Database

### H2 Console
Access H2 Console at: `http://localhost:8080/h2-console`

**Connection Details:**
- JDBC URL: `jdbc:h2:mem:internhub`
- Username: `sa`
- Password: (leave empty)

## Demo Credentials

### Student
- Email: `student@college.edu`
- Password: `student123`

### Faculty
- Email: `faculty@college.edu`
- Password: `faculty123`

## Sample Data
The application automatically initializes with demo user accounts only:
- 1 Student demo account
- 1 Faculty demo account

No dummy internships or applications are pre-loaded. Users can create their own data through the application.

## CORS Configuration
CORS is enabled for:
- `http://localhost:5173` (Vite)
- `http://localhost:3000` (React)

## Testing
Run tests with:
```bash
mvn test
```

## Build for Production
```bash
mvn clean package
java -jar target/portal-1.0.0.jar
```

## Notes
- Database is in-memory (H2), data resets on restart
- For production, switch to MySQL/PostgreSQL
- Add Spring Security for authentication
- Implement file upload for screenshots
- Add validation and error handling
