# Prepzo – AI-Powered Interview Preparation Platform

Prepzo is an AI-powered interview preparation platform designed to help students and job seekers improve their interview skills through personalized preparation and mock interview experiences.

The platform combines a modern React frontend with a Java Spring Boot backend, Firebase Authentication, and MySQL database integration to provide a structured interview preparation experience.

## ✨ Key Features

- **User Authentication:** Secure user authentication with Firebase and Google Sign-In.
- **Personalized Dashboard:** A centralized dashboard for accessing interview preparation features.
- **Resume Management:** Select and use resumes during interview preparation.
- **Interview Configuration:** Customize interviews based on job role, interview type, difficulty level, and duration.
- **AI Mock Interview Interface:** Dedicated interview room with a video-call-style interface.
- **Camera Preview:** Camera integration for interview simulation.
- **Interview Timer:** Track interview duration in real time.
- **Answer Submission:** Interface for submitting candidate responses.
- **User Data Management:** Synchronization of Firebase user information with the MySQL database.

## 🛠️ Technology Stack

### Frontend
- React.js
- Vite
- JavaScript (JSX)
- Tailwind CSS
- Framer Motion
- React Router

### Backend
- Java 21
- Spring Boot
- Spring Web
- Spring Data JPA
- Maven

### Database & Authentication
- MySQL
- Firebase Authentication
- Google OAuth / Google Sign-In

### Development Tools
- Visual Studio Code
- IntelliJ IDEA
- Git & GitHub
- Postman

## 🏗️ System Architecture

Prepzo follows a frontend-backend architecture where the React application communicates with the Spring Boot backend through REST APIs.

```text
              PREPZO
                 |
       +---------+---------+
       |                   |
    FRONTEND             BACKEND
       |                   |
   React + Vite        Spring Boot
       |                   |
   Tailwind CSS         REST APIs
       |                   |
   Framer Motion       Spring Data JPA
       |                   |
       +--------+----------+
                |
             MySQL
                |
        User Information

       Firebase Authentication
                |
          Google Sign-In
```

## 📂 Project Structure

```text
Prepzo/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   └── ...
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       └── resources/
│   └── pom.xml
│
├── screenshots/
│
├── .gitignore
└── README.md
```

*The folder structure above is representative; adjust it to match the actual project directories.*

## ⚙️ Installation & Setup

### Prerequisites

Make sure you have installed:

- Node.js and npm
- Java JDK 21
- Maven
- MySQL Server
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/Prepzo.git
```

Navigate to the project directory:

```bash
cd Prepzo
```

### 2. Frontend Setup

Navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Configure your Firebase credentials using your local environment configuration.

Start the development server:

```bash
npm run dev
```

The frontend will generally run at:

```text
http://localhost:5173
```

### 3. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Configure your MySQL database and database credentials in the application's local configuration.

Example database configuration:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/prepzo_db
spring.datasource.username=YOUR_DB_USERNAME
spring.datasource.password=YOUR_DB_PASSWORD

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true

server.port=8080
```

Build the project:

```bash
mvn clean install
```

Run the Spring Boot application:

```bash
mvn spring-boot:run
```

The backend will generally run at:

```text
http://localhost:8080
```

## 🔐 Environment Configuration

For security, keep sensitive credentials outside the repository.

Configure the following locally:

- Firebase project configuration.
- Google Sign-In settings.
- MySQL database credentials.
- Any external AI API credentials used by the application.

**Important:** Never commit API keys, passwords, Firebase service account files, or private credentials to GitHub.

## 🚀 Application Workflow

1. Users access Prepzo through the landing page.
2. Users register or sign in using Firebase Authentication.
3. User information is synchronized with the Spring Boot backend.
4. Users access their personalized dashboard.
5. Users navigate to the AI Mock Interview section.
6. Users configure their interview by selecting a resume, job role, interview type, difficulty, and duration.
7. The application opens a dedicated interview room.
8. Candidates can use the interview interface to simulate an interview and submit their responses.

## 🔮 Future Enhancements

- AI-powered interview question generation.
- Voice-based interactive mock interviews.
- AI interviewer with animated avatar and speech synchronization.
- Real-time answer evaluation and feedback.
- Resume and job description analysis.
- Detailed interview performance reports.
- Personalized improvement recommendations.


## 👨‍💻 Author

**YOUR NAME**

- GitHub: https://github.com/dibya28
- LinkedIn: www.linkedin.com/in/dibyagni



---

⭐ If you find this project interesting, consider giving the repository a star!
