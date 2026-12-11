# RoadGuard AI 🚦
### Intelligent Road Accident Monitoring, Location Tracking & Road Safety Platform

RoadGuard AI is a web-based road safety platform designed to support accident monitoring, geographical location tracking, accident data analysis, hotspot identification, and road accident forecasting using machine learning.

The platform combines interactive maps, data analytics, and machine learning to help users explore road accident patterns and understand road safety conditions.

---

## 🚀 Key Features

### 1. User Authentication
- User registration and login.
- JWT-based authentication.
- Protected dashboard routes.
- Password management and logout.

### 2. Live GPS Location Tracking
- Browser-based GPS location detection.
- Interactive maps using Leaflet and OpenStreetMap.
- Latitude and longitude display.
- Location accuracy information.
- Refresh and continuous tracking controls.

### 3. Accident Hotspot Monitoring
- Accident hotspot visualization.
- Geographical accident information.
- Interactive map interface.
- Empty-state handling when GPS accident records are unavailable.

### 4. Accident Analytics
- National road accident statistics.
- Year-wise accident analysis.
- State-wise accident comparisons.
- Interactive charts and visualizations.
- Accident trend exploration.

### 5. Machine Learning Accident Forecasting
- Historical accident data processing.
- State-wise accident forecasting.
- Forecast year selection.
- Model evaluation using MAE, RMSE and R².
- Comparison with a previous-year baseline.

### 6. Accident Management
- Add accident records.
- View and search accident reports.
- Edit and delete accident records.
- Accident severity classification.
- Input validation for accident details and geographical coordinates.

### 7. Road Safety Information
- Road safety awareness.
- Accident prevention information.
- Safe driving guidance.

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Styling | Tailwind CSS |
| Icons | Lucide React |
| Navigation | React Router |
| Maps | Leaflet, OpenStreetMap |
| Backend | Python, FastAPI |
| Database | SQLite, SQLAlchemy |
| Authentication | JWT |
| Data Processing | Pandas, NumPy |
| Machine Learning | Scikit-learn |
| API Architecture | REST API |

---

## 📂 Project Structure

```text
Roadguard_AI/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── ...
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── app/
│   │   ├── core/
│   │   ├── models/
│   │   ├── routers/
│   │   └── ...
│   └── ...
│
├── datasets/
│
└── README.md
```

---

## ⚙️ Installation and Setup

### Prerequisites
- Python 3.12
- Node.js and npm
- Visual Studio Code
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/Roadguard_AI.git
cd Roadguard_AI
```

### 2. Start the Backend

```powershell
cd backend

python -m venv venv

.\venv\Scripts\python.exe -m pip install -r requirements.txt

.\venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Backend API:

`http://127.0.0.1:8000`

Interactive API documentation:

`http://127.0.0.1:8000/docs`

### 3. Start the Frontend

Open another terminal:

```powershell
cd frontend

npm install

npm run dev
```

Frontend application:

`http://localhost:5173`

---

## 📊 Machine Learning

RoadGuard AI uses historical Indian road accident statistics to explore accident trends and generate state-wise forecasts.

The machine learning component includes:

- Historical dataset preparation.
- Data cleaning and preprocessing.
- Model training and prediction.
- Forecast evaluation.
- Comparison against a previous-year baseline.

Model evaluation metrics include:

- Mean Absolute Error (MAE)
- Root Mean Squared Error (RMSE)
- R-squared (R²)

Forecasts are estimates based on historical data and should not be interpreted as guaranteed future accident counts.

---

## 🗺️ GPS and Mapping

The application uses the browser Geolocation API to request the user's actual device location.

Leaflet and OpenStreetMap provide interactive map visualization.

Location access requires browser permission. The application should not present demonstration coordinates as a user's actual GPS position.

---

## 🔐 Security

- Password hashing.
- JWT-based authentication.
- Protected application routes.
- Backend input validation.
- Controlled access to authenticated features.

---

## 🎯 Project Objectives

1. Improve access to road accident information.
2. Explore geographical accident patterns.
3. Provide real-time device location tracking with user permission.
4. Analyze historical road accident statistics.
5. Apply machine learning to accident trend forecasting.
6. Promote road safety awareness.

---

## 🔮 Future Enhancements

- Integration of verified real-time accident feeds.
- More detailed geographical hotspot analysis.
- PostgreSQL database migration.
- Advanced accident severity prediction.
- Real-time emergency notification integration.
- Mobile application support.
- Improved machine learning model performance.

---

## 👨‍💻 Developer

**Project:** RoadGuard AI  
**Domain:** Artificial Intelligence and Data Science  
**Project Type:** Full-Stack Web Application with Machine Learning

---

## ⚠️ Disclaimer

RoadGuard AI is an educational and analytical project. Forecasts and statistical visualizations are intended for informational purposes and should not replace official emergency services, verified traffic information, or professional road safety guidance.
