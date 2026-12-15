
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Public Pages
import Home from "./pages/Home";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

// Authentication
import ProtectedRoute from "./components/ProtectedRoute";

// Dashboard Layout
import DashboardLayout from "./components/layout/Dashboardlayout";

// Dashboard Pages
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
// IMPORTANT: lowercase filename matches sightline.jsx
import Sightline from "./pages/sightline";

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

            <Route path="/dashboard" element={<Dashboard />} />

            <Route path="/location" element={<LocationAccess />} />

            <Route path="/safe-route" element={<SafeRoute />} />

            <Route path="/report-hazard" element={<HazardReports />} />

            <Route path="/emergency-sos" element={<EmergencySOS />} />

            <Route path="/sightline" element={<Sightline />} />

            <Route path="/hotspots" element={<AccidentHotspots />} />

            <Route path="/analytics" element={<Analytics />} />

            <Route path="/safety" element={<Safety />} />

            <Route path="/reports" element={<Reports />} />

            <Route path="/profile" element={<Profile />} />

            <Route path="/add-accident" element={<AddAccident />} />

          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
