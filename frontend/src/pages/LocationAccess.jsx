
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { MapPin, Navigation, RefreshCw, ShieldCheck } from "lucide-react";
import LocationMap from "../components/common/LocationMap";

function LocationAccess() {
  const navigate = useNavigate();

  const [status, setStatus] = useState("idle");
  const [location, setLocation] = useState(null);
  const [error, setError] = useState("");

  const getLocation = () => {
    setError("");

    if (!navigator.geolocation) {
      setStatus("error");
      setError("Your browser does not support location services.");
      return;
    }

    setStatus("loading");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
        });

        setStatus("success");
      },
      (err) => {
        setStatus("error");

        if (err.code === 1) {
          setError("Location permission denied. Please allow location access in your browser settings.");
        } else if (err.code === 2) {
          setError("Your current location is unavailable. Please try again.");
        } else if (err.code === 3) {
          setError("Location request timed out. Please try again.");
        } else {
          setError("Unable to detect your location.");
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="flex items-center justify-between border-b bg-white px-6 py-5 md:px-12">
        <Link to="/" className="text-2xl font-bold text-[#102b50]">
          RoadGuard <span className="text-cyan-600">AI</span>
        </Link>

        <Link to="/login" className="text-sm font-semibold text-slate-500 hover:text-[#102b50]">
          Back to Login
        </Link>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10">
        <div className="mb-8">
          <p className="mb-2 text-sm font-bold uppercase tracking-widest text-cyan-700">
            GPS Location Services
          </p>

          <h1 className="text-3xl font-bold text-[#102b50] md:text-4xl">
            Your Location, On the Map
          </h1>

          <p className="mt-3 max-w-2xl text-slate-500">
            Detect your current device location and view your position
            on the RoadGuard AI interactive map.
          </p>
        </div>

        <div className="grid gap-7 lg:grid-cols-[1fr_1.7fr]">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700">
              <MapPin size={25} />
            </div>

            <h2 className="text-xl font-bold text-[#102b50]">
              Location Access
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Your permission is required before your device location
              can be detected.
            </p>

            <button
              onClick={getLocation}
              disabled={status === "loading"}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#102b50] px-5 py-4 text-sm font-bold text-white transition hover:bg-[#173d6c] disabled:opacity-60"
            >
              {status === "loading" ? (
                "Detecting Location..."
              ) : (
                <>
                  <Navigation size={18} />
                  {location ? "Refresh Location" : "Detect My Location"}
                </>
              )}
            </button>

            {error && (
              <div className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            {location && (
              <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                <div className="flex items-center gap-2 font-bold text-emerald-800">
                  <ShieldCheck size={19} />
                  Location Detected
                </div>

                <div className="mt-4 space-y-3 text-sm text-emerald-900">
                  <div>
                    <p className="text-xs text-emerald-700">Latitude</p>
                    <p className="font-semibold">{location.latitude.toFixed(6)}</p>
                  </div>

                  <div>
                    <p className="text-xs text-emerald-700">Longitude</p>
                    <p className="font-semibold">{location.longitude.toFixed(6)}</p>
                  </div>

                  <div>
                    <p className="text-xs text-emerald-700">GPS Accuracy</p>
                    <p className="font-semibold">
                      Approximately {Math.round(location.accuracy)} metres
                    </p>
                  </div>
                </div>
              </div>
            )}

            <p className="mt-5 text-xs leading-5 text-slate-400">
              Location is requested only when you press the detection button.
              Continuous tracking is not enabled.
            </p>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-[#102b50]">Live Location Map</h2>
                <p className="mt-1 text-xs text-slate-500">
                  OpenStreetMap
                </p>
              </div>

              <button
                onClick={getLocation}
                disabled={status === "loading"}
                title="Refresh location"
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                <RefreshCw size={18} />
              </button>
            </div>

            <LocationMap location={location} />

            {!location && (
              <p className="mt-3 text-center text-sm text-slate-400">
                Detect your location to display your position here.
              </p>
            )}
          </section>
        </div>

        {location && (
          <div className="mt-7 flex justify-end">
            <button
              onClick={() => navigate("/dashboard", { state: { location } })}
              className="rounded-xl bg-cyan-600 px-7 py-3.5 font-bold text-white transition hover:bg-cyan-700"
            >
              Continue to Dashboard
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default LocationAccess;
