
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Public pages
import Home from "./pages/Home";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

// Application pages
import LocationAccess from "./pages/LocationAccess";
import Dashboard from "./pages/Dashboard";
import AccidentHotspots from "./pages/AccidentHotspots";
import Analytics from "./pages/Analytics";
import Safety from "./pages/Safety";
import Reports from "./pages/Reports";
import Profile from "./pages/Profile";
import AddAccident from "./pages/AddAccident";

// Layout and authentication
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./components/layout/DashboardLayout";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Application */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/location" element={<LocationAccess />} />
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
