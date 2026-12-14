
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Public Pages
import Home from "./pages/Home";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

// Authentication
import ProtectedRoute from "./components/ProtectedRoute";

// Dashboard Layout
import DashboardLayout from "./components/layout/Dashboardlayout";
// Existing Dashboard Pages
import Dashboard from "./pages/Dashboard";
import LocationAccess from "./pages/LocationAccess";
import SafeRoute from "./pages/SafeRoute";
import HazardReports from "./pages/HazardReports";
import AccidentHotspots from "./pages/AccidentHotspots";
import Analytics from "./pages/Analytics";
import Safety from "./pages/Safety";
import Reports from "./pages/Reports";
import Profile from "./pages/Profile";
import AddAccident from "./pages/AddAccident";

// Emergency SOS
import EmergencySOS from "./pages/EmergencySOS";

// RoadGuard Sightline
import Sightline from "./pages/Sightline";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Dashboard Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>

            {/* Dashboard */}
            <Route
              path="/dashboard"
              element={<Dashboard />}
            />

            {/* GPS Location */}
            <Route
              path="/location"
              element={<LocationAccess />}
            />

            {/* Smart Safe Route */}
            <Route
              path="/safe-route"
              element={<SafeRoute />}
            />

            {/* Road Hazard Reporting */}
            <Route
              path="/report-hazard"
              element={<HazardReports />}
            />

            {/* Emergency SOS */}
            <Route
              path="/emergency-sos"
              element={<EmergencySOS />}
            />

            {/* RoadGuard Sightline */}
            <Route
              path="/sightline"
              element={<Sightline />}
            />

            {/* Accident Monitoring */}
            <Route
              path="/hotspots"
              element={<AccidentHotspots />}
            />

            {/* Analytics */}
            <Route
              path="/analytics"
              element={<Analytics />}
            />

            {/* Road Safety Information */}
            <Route
              path="/safety"
              element={<Safety />}
            />

            {/* Accident Reports */}
            <Route
              path="/reports"
              element={<Reports />}
            />

            {/* User Profile */}
            <Route
              path="/profile"
              element={<Profile />}
            />

            {/* Add Accident */}
            <Route
              path="/add-accident"
              element={<AddAccident />}
            />

          </Route>
        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;
