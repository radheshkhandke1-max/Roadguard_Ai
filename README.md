# RoadGuard AI 🚦

### Intelligent Road Accident Monitoring, Location Tracking and Road Safety Platform

RoadGuard AI is a full-stack web application developed to explore road accident patterns, monitor device location with user permission, visualize accident statistics, identify geographical accident hotspots where location data is available, and forecast accident trends using machine learning.

## Features

- **User Authentication:** Registration, login, JWT authentication and protected routes.
- **Live GPS Tracking:** Browser-based location detection, coordinates, accuracy and interactive maps.
- **Accident Hotspots:** Geographical visualization of accident records when GPS data is available.
- **Accident Analytics:** National, state-wise and year-wise accident statistics.
- **ML Forecasting:** State-wise accident trend forecasting and model evaluation.
- **Accident Management:** Add, search, view, edit and delete accident records.
- **Road Safety:** Safety awareness and accident prevention information.
- **Responsive Interface:** Dashboard and application pages designed for different screen sizes.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Styling | Tailwind CSS |
| Icons | Lucide React |
| Routing | React Router |
| Maps | Leaflet, OpenStreetMap |
| Backend | Python, FastAPI |
| Database | SQLite, SQLAlchemy |
| Authentication | JWT |
| Data Processing | Pandas, NumPy |
| Machine Learning | Scikit-learn |

## Project Structure

```text
Roadguard_AI/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── db/
│   │   ├── models/
│   │   ├── schemas/
│   │   └── services/
│   ├── datasets/
│   ├── requirements.txt
│   └── ...
├── datasets/
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── ...
├── .gitignore
├── package.json
└── README.md
```

## Installation

### Requirements

- Python 3.12
- Node.js and npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/Roadguard_AI.git
cd Roadguard_AI
```

### 2. Set up the backend

```powershell
cd backend

python -m venv venv

.\venv\Scripts\python.exe -m pip install -r requirements.txt
```

Configure the required environment variables using a local `.env` file. Do not upload secrets to GitHub.

Start the backend:

```powershell
.\venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Backend: http://127.0.0.1:8000

API documentation: http://127.0.0.1:8000/docs

### 3. Set up the frontend

Open a second terminal:

```powershell
cd frontend

npm install

npm run dev
```

Frontend: http://localhost:5173

## Machine Learning

The machine learning component processes historical Indian road accident statistics to explore accident trends and generate state-wise forecasts.

Model evaluation includes:

- Mean Absolute Error (MAE)
- Root Mean Squared Error (RMSE)
- R-squared (R²)
- Previous-year baseline comparison

Forecasts are estimates based on historical information and are not guaranteed future accident counts.

## GPS and Maps

The application uses the browser Geolocation API to request the user's actual device location. Leaflet and OpenStreetMap provide interactive maps.

Location access requires user permission. Accident hotspot visualization depends on the availability of geographical accident records.

## Security

- Password hashing
- JWT-based authentication
- Protected routes
- Backend input validation
- Environment-based configuration

## Future Enhancements

- Verified real-time accident data integration
- Improved geographical hotspot detection
- PostgreSQL support
- Enhanced machine learning models
- Emergency notification integration
- Mobile application support

## Project Information

**Project:** RoadGuard AI  
**Domain:** Artificial Intelligence and Data Science  
**Type:** Full-Stack Web Application with Machine Learning

## Disclaimer

RoadGuard AI is an educational and analytical project. Statistical results and forecasts are informational and should not replace official accident reports, emergency services or verified traffic information.## Application Screenshots

Screenshots of the RoadGuard AI application will be added here.

Planned application views:

- Home Page
- User Dashboard
- Accident Analytics and ML Forecasting
- Accident Hotspots
- Accident Reports

## Project Status

RoadGuard AI is an actively developed project. Features and improvements are being added and tested progressively.

## Author

Developed as a B.Tech Artificial Intelligence and Data Science project.

GitHub: https://github.com/radheshkhandke1-max