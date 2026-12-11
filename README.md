# ðŸ›£ï¸ RoadGuard AI
### Intelligent Road Accident Monitoring, Location Tracking & Road Safety Platform

RoadGuard AI is a full-stack web application designed to improve road safety through accident data analysis, GPS-based location tracking, geographical accident hotspot visualization, and machine learning-based accident forecasting.

The platform combines modern web technologies, data analytics, and artificial intelligence to help users explore historical road accident patterns and understand potential accident risks across Indian states.

---

## ðŸš€ Key Features

### 1. Secure User Authentication
- User registration and login.
- JWT-based authentication.
- Password hashing.
- Protected application routes.
- User profile management.

### 2. Live GPS Location Tracking
- Browser-based GPS location detection.
- User-controlled location permissions.
- Latitude and longitude display.
- Location accuracy information.
- Interactive maps using Leaflet and OpenStreetMap.
- Location refresh and continuous tracking controls.

### 3. Accident Hotspot Visualization
- Geographical visualization of available accident records.
- Identification of accident-prone areas where geographical data is available.
- Interactive accident hotspot map.

### 4. Accident Analytics
- National accident statistics.
- State-wise accident analysis.
- Year-wise accident trends.
- Interactive data visualizations.
- Historical accident comparisons.

### 5. Machine Learning Accident Forecasting
- State-wise accident forecasting.
- Future accident trend estimation.
- Actual versus predicted comparisons.
- Model evaluation using MAE, RMSE and RÂ².
- Previous-year baseline comparison.

### 6. Accident Records Management
- Add accident records.
- View accident information.
- Search and filter records.
- Edit existing records.
- Delete accident records.

### 7. Road Safety Information
- Road safety awareness.
- Accident prevention information.
- Safe driving guidance.

### 8. Responsive User Interface
- Modern dashboard.
- Responsive layouts.
- Interactive navigation.
- Professional data visualization.

---

## ðŸ–¥ï¸ Application Screenshots

### Home Page
![RoadGuard AI Home Page](docs/screenshots/home.png)

### Dashboard
![RoadGuard AI Dashboard](docs/screenshots/dashboard.png)

### Accident Analytics and ML Forecasting
![RoadGuard AI Analytics](docs/screenshots/analytics.png)

### Accident Hotspots
![RoadGuard AI Hotspots](docs/screenshots/hotspots.png)

### Accident Reports
![RoadGuard AI Reports](docs/screenshots/reports.png)

---

## ðŸ› ï¸ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Styling | Tailwind CSS |
| Icons | Lucide React |
| Routing | React Router |
| Backend | Python, FastAPI |
| Database | SQLite, SQLAlchemy |
| Authentication | JWT |
| Data Processing | Pandas, NumPy |
| Machine Learning | Scikit-learn |
| Mapping | Leaflet, OpenStreetMap |
| API Architecture | REST APIs |
| Development Tools | VS Code, Git, GitHub |

---

## ðŸ—ï¸ System Architecture

RoadGuard AI follows a client-server architecture.

```text
              USER
                |
                v
       REACT FRONTEND
          (Vite)
                |
                v
          REST APIs
                |
                v
        FASTAPI BACKEND
                |
       +--------+--------+
       |        |        |
       v        v        v
    SQLite   Analytics   ML Model
   Database  Processing Forecasting
       |        |        |
       +--------+--------+
                |
                v
       PROCESSED RESULTS
                |
                v
       REACT DASHBOARD
                |
                v
       USER VISUALIZATION
```

The browser Geolocation API provides device location with user permission, while Leaflet and OpenStreetMap provide interactive geographical visualization.

---

## ðŸ“‚ Project Structure

```text
Roadguard_AI/
â”‚
â”œâ”€â”€ backend/
â”‚   â”œâ”€â”€ app/
â”‚   â”‚   â”œâ”€â”€ api/
â”‚   â”‚   â”œâ”€â”€ core/
â”‚   â”‚   â”œâ”€â”€ db/
â”‚   â”‚   â”œâ”€â”€ models/
â”‚   â”‚   â”œâ”€â”€ schemas/
â”‚   â”‚   â””â”€â”€ services/
â”‚   â”‚
â”‚   â”œâ”€â”€ datasets/
â”‚   â”œâ”€â”€ requirements.txt
â”‚   â””â”€â”€ ...
â”‚
â”œâ”€â”€ frontend/
â”‚   â”œâ”€â”€ public/
â”‚   â”œâ”€â”€ src/
â”‚   â”œâ”€â”€ package.json
â”‚   â””â”€â”€ ...
â”‚
â”œâ”€â”€ datasets/
â”‚
â”œâ”€â”€ docs/
â”‚   â””â”€â”€ screenshots/
â”‚       â”œâ”€â”€ home.png
â”‚       â”œâ”€â”€ dashboard.png
â”‚       â”œâ”€â”€ analytics.png
â”‚       â”œâ”€â”€ hotspots.png
â”‚       â””â”€â”€ reports.png
â”‚
â”œâ”€â”€ .gitignore
â””â”€â”€ README.md
```

---

## âš™ï¸ Installation and Setup

### Prerequisites

Install the following before running the application:

- Python 3.12
- Node.js and npm
- Git
- Visual Studio Code (recommended)

### Step 1: Clone the Repository

Replace the repository URL below with your actual GitHub repository URL.

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd Roadguard_AI
```

### Step 2: Set Up the Backend

Open a terminal:

```powershell
cd backend
```

Create a Python virtual environment:

```powershell
python -m venv venv
```

Install backend dependencies:

```powershell
.\venv\Scripts\python.exe -m pip install -r requirements.txt
```

Configure the backend environment variables according to the application configuration. Keep private credentials outside GitHub.

Start the FastAPI server:

```powershell
.\venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Backend URL:

http://127.0.0.1:8000

API documentation:

http://127.0.0.1:8000/docs

Health check:

http://127.0.0.1:8000/api/health

### Step 3: Set Up the Frontend

Open a second terminal:

```powershell
cd frontend
```

Install dependencies:

```powershell
npm install
```

Start the development server:

```powershell
npm run dev
```

Frontend URL:

http://localhost:5173

**Note:** Keep both backend and frontend servers running while using the application.

---

## ðŸ¤– Machine Learning Implementation

The machine learning component uses historical Indian road accident statistics to analyze accident patterns and estimate future trends.

The forecasting functionality supports:

- State-wise accident prediction.
- Historical trend analysis.
- Future-year forecasting.
- Actual versus predicted comparisons.

### Model Evaluation

The forecasting model is evaluated using:

| Metric | Purpose |
|---|---|
| MAE | Measures average absolute prediction error. |
| RMSE | Measures prediction error while penalizing larger errors. |
| RÂ² | Measures how well the model explains variation in the data. |

The model is also compared against a previous-year baseline.

Forecasts are estimates derived from historical data and should not be interpreted as guaranteed future accident counts.

---

## ðŸ“Š Dataset and Data Processing

RoadGuard AI uses historical Indian road accident statistics.

The data processing workflow includes:

1. Dataset collection.
2. Data cleaning.
3. Missing-value handling.
4. Data transformation.
5. Statistical analysis.
6. Database integration.
7. Machine learning forecasting.

Python libraries such as Pandas and NumPy are used for data processing.

Scikit-learn is used for machine learning and model evaluation.

---

## ðŸ—ºï¸ GPS and Mapping Implementation

The location tracking feature uses the browser Geolocation API.

The application can retrieve:

- Current latitude.
- Current longitude.
- Location accuracy.
- Device location updates.

Leaflet and OpenStreetMap are used to display interactive maps.

Location access requires explicit browser permission. The application does not treat fabricated coordinates as actual device GPS information.

Accident hotspot visualization depends on the geographical information available in the accident dataset.

---

## ðŸ” Security

Security features include:

- Password hashing.
- JWT-based authentication.
- Protected frontend routes.
- Backend input validation.
- Environment-based configuration.
- User-controlled GPS permissions.

Sensitive credentials and local database files should not be committed to the public repository.

---

## ðŸ§ª Testing and Validation

The application has undergone development and integration testing.

Testing includes:

- Backend API availability.
- Frontend navigation.
- Authentication workflow.
- Dashboard data integration.
- Accident record management.
- ML forecasting functionality.
- GPS page accessibility.
- Responsive interface testing.
- Browser console and network diagnostics.

The final integration checklist was completed successfully with 23/23 checks reported as passed.

---

## ðŸ”® Future Enhancements

Potential future improvements include:

- Integration with verified real-time accident data sources.
- More advanced geographical hotspot analysis.
- PostgreSQL database support.
- Improved forecasting models.
- Emergency notification integration.
- Mobile application support.
- Additional geographical and temporal risk analysis.

---

## ðŸŽ¯ Project Information

| Field | Details |
|---|---|
| Project Name | RoadGuard AI |
| Project Domain | Artificial Intelligence and Data Science |
| Project Type | Full-Stack Web Application |
| Primary Focus | Road Accident Analytics and Forecasting |
| Frontend | React.js |
| Backend | FastAPI |
| Database | SQLite |
| Machine Learning | Scikit-learn |
| Mapping | Leaflet and OpenStreetMap |

---

## ðŸ‘¨â€ðŸ’» Author

**Developed as a B.Tech Artificial Intelligence and Data Science project.**

GitHub Profile:
https://github.com/radheshkhandke1-max

---

## âš ï¸ Disclaimer

RoadGuard AI is an educational and analytical project.

Accident statistics and machine learning forecasts are provided for informational purposes. They should not replace official government accident reports, verified traffic information, professional road safety assessments, or emergency services.

---

â­ If you find this project interesting, consider starring the repository on GitHub.

