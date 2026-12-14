
import { useState } from "react";
import {
  AlertTriangle,
  MapPin,
  Navigation,
  Phone,
  Share2,
  Copy,
  RefreshCw,
  ShieldCheck,
  MessageSquare,
  ExternalLink,
  LocateFixed,
} from "lucide-react";

function EmergencySOS() {
  const [location, setLocation] = useState(null);
  const [gpsStatus, setGpsStatus] = useState("idle");
  const [error, setError] = useState("");
  const [shareMessage, setShareMessage] = useState("");

  const getLocation = () => {
    setError("");
    setShareMessage("");

    if (!navigator.geolocation) {
      setGpsStatus("error");
      setError("Your browser does not support GPS location services.");
      return;
    }

    setGpsStatus("loading");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const currentLocation = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
        };

        setLocation(currentLocation);
        setGpsStatus("success");
      },
      (err) => {
        setGpsStatus("error");

        if (err.code === 1) {
          setError(
            "Location permission was denied. Please allow location access in your browser settings."
          );
        } else if (err.code === 2) {
          setError(
            "Your current location is unavailable. Please try again."
          );
        } else if (err.code === 3) {
          setError(
            "The GPS request timed out. Please try again."
          );
        } else {
          setError("Unable to detect your current location.");
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 0,
      }
    );
  };

  const mapsLink = location
    ? `https://www.google.com/maps?q=${location.latitude},${location.longitude}`
    : "";

  const emergencyMessage = location
    ? `EMERGENCY! I may need assistance. My current location is: ${mapsLink}. GPS accuracy is approximately ${Math.round(
        location.accuracy
      )} metres.`
    : "";

  const callEmergencyNumber = () => {
    const confirmed = window.confirm(
      "You are about to open your phone dialler for India's emergency number 112. Continue?"
    );

    if (confirmed) {
      window.location.href = "tel:112";
    }
  };

  const openMapsLocation = () => {
    if (!location) return;

    const confirmed = window.confirm(
      "Open your current GPS location in Google Maps?"
    );

    if (confirmed) {
      window.open(mapsLink, "_blank", "noopener,noreferrer");
    }
  };

  const shareEmergencyMessage = async () => {
    if (!location) {
      setShareMessage("Please detect your GPS location first.");
      return;
    }

    const confirmed = window.confirm(
      "Share your current location and emergency message using your device's sharing options?"
    );

    if (!confirmed) return;

    setShareMessage("");

    if (navigator.share) {
      try {
        await navigator.share({
          title: "RoadGuard AI Emergency SOS",
          text: emergencyMessage,
          url: mapsLink,
        });

        setShareMessage(
          "The sharing interface was opened. Check your selected app to confirm whether the message was sent."
        );
      } catch (err) {
        if (err.name !== "AbortError") {
          setShareMessage(
            "Sharing could not be completed. You can copy the location link instead."
          );
        }
      }
    } else {
      try {
        await navigator.clipboard.writeText(emergencyMessage);

        setShareMessage(
          "Emergency message copied. You can paste it into a message or sharing app."
        );
      } catch {
        setShareMessage(
          "Automatic copying is unavailable in this browser. Use the Google Maps link below."
        );
      }
    }
  };

  const copyLocationLink = async () => {
    if (!location) {
      setShareMessage("Please detect your GPS location first.");
      return;
    }

    try {
      await navigator.clipboard.writeText(mapsLink);
      setShareMessage("Google Maps location link copied successfully.");
    } catch {
      setShareMessage(
        "Copying is unavailable. You can open the location in Google Maps instead."
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6 md:px-8 md:py-8">
      <div className="mx-auto max-w-6xl">

        {/* Page Heading */}
        <div className="mb-8">
          <div className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-red-600">
            <AlertTriangle size={17} />
            Emergency Assistance
          </div>

          <h1 className="text-3xl font-bold text-[#10213D] md:text-4xl">
            Emergency SOS
          </h1>

          <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-500 md:text-base">
            Access emergency assistance, detect your current GPS location,
            and share your location with trusted people when you need help.
          </p>
        </div>

        {/* Emergency Warning */}
        <section className="mb-7 overflow-hidden rounded-2xl border border-red-200 bg-white shadow-sm">
          <div className="flex flex-col gap-5 p-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <AlertTriangle size={30} />
              </div>

              <div>
                <h2 className="text-xl font-bold text-[#10213D]">
                  Need immediate emergency assistance?
                </h2>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                  India's national emergency number is 112. Use the button
                  to open your device's phone dialler.
                </p>
              </div>
            </div>

            <button
              onClick={callEmergencyNumber}
              className="flex shrink-0 items-center justify-center gap-3 rounded-xl bg-red-600 px-7 py-4 font-bold text-white shadow-sm transition hover:bg-red-700"
            >
              <Phone size={21} />
              Call 112
            </button>
          </div>
        </section>

        {/* Main Content */}
        <div className="grid gap-7 lg:grid-cols-2">

          {/* GPS Location */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                <LocateFixed size={25} />
              </div>

              <div>
                <h2 className="text-xl font-bold text-[#10213D]">
                  Current GPS Location
                </h2>
                <p className="text-sm text-slate-500">
                  Detect your device coordinates
                </p>
              </div>
            </div>

            <button
              onClick={getLocation}
              disabled={gpsStatus === "loading"}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#10213D] px-5 py-4 font-bold text-white transition hover:bg-[#193b68] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {gpsStatus === "loading" ? (
                <>
                  <RefreshCw size={19} className="animate-spin" />
                  Detecting GPS Location...
                </>
              ) : (
                <>
                  <Navigation size={19} />
                  {location ? "Refresh My Location" : "Detect My Location"}
                </>
              )}
            </button>

            {error && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            {location && (
              <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-5">
                <div className="mb-4 flex items-center gap-2 font-bold text-emerald-800">
                  <ShieldCheck size={20} />
                  GPS Location Detected
                </div>

                <div className="space-y-4 text-sm">
                  <div>
                    <p className="text-emerald-700">Latitude</p>
                    <p className="mt-1 break-all font-bold text-emerald-950">
                      {location.latitude.toFixed(6)}
                    </p>
                  </div>

                  <div>
                    <p className="text-emerald-700">Longitude</p>
                    <p className="mt-1 break-all font-bold text-emerald-950">
                      {location.longitude.toFixed(6)}
                    </p>
                  </div>

                  <div>
                    <p className="text-emerald-700">GPS Accuracy</p>
                    <p className="mt-1 font-bold text-emerald-950">
                      Approximately {Math.round(location.accuracy)} metres
                    </p>
                  </div>
                </div>
              </div>
            )}

            {!location && gpsStatus === "idle" && (
              <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
                <MapPin className="mx-auto mb-2 text-slate-400" size={28} />
                <p className="text-sm text-slate-500">
                  Your GPS coordinates will appear here after you request
                  location access.
                </p>
              </div>
            )}

            <p className="mt-5 text-xs leading-5 text-slate-400">
              GPS is requested only when you press the location button.
              This SOS page does not automatically track your movements.
            </p>
          </section>

          {/* Location Sharing */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700">
                <Share2 size={24} />
              </div>

              <div>
                <h2 className="text-xl font-bold text-[#10213D]">
                  Share Emergency Location
                </h2>
                <p className="text-sm text-slate-500">
                  Share your location when you need help
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
              <div className="mb-3 flex items-center gap-2 font-semibold text-[#10213D]">
                <MessageSquare size={18} />
                Emergency Message
              </div>

              <p className="break-words text-sm leading-6 text-slate-600">
                {location
                  ? emergencyMessage
                  : "Detect your GPS location to prepare an emergency message containing your Google Maps location link."}
              </p>
            </div>

            <button
              onClick={shareEmergencyMessage}
              disabled={!location}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-4 font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Share2 size={19} />
              Share Emergency Message
            </button>

            <button
              onClick={copyLocationLink}
              disabled={!location}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-4 font-bold text-[#10213D] transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Copy size={18} />
              Copy Google Maps Link
            </button>

            {shareMessage && (
              <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm leading-6 text-blue-800">
                {shareMessage}
              </div>
            )}

            {location && (
              <button
                onClick={openMapsLocation}
                className="mt-4 flex w-full items-center justify-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-900"
              >
                Open Location in Google Maps
                <ExternalLink size={16} />
              </button>
            )}
          </section>
        </div>

        {/* Safety Information */}
        <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
              <ShieldCheck size={23} />
            </div>

            <div>
              <h2 className="font-bold text-[#10213D]">
                Important Safety Information
              </h2>

              <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-600">
                <li>
                  • In an emergency, contact the appropriate emergency
                  service directly.
                </li>
                <li>
                  • Check your GPS accuracy before sharing your location.
                </li>
                <li>
                  • Sharing options depend on your browser and device.
                </li>
                <li>
                  • RoadGuard AI does not automatically call emergency
                  services or send messages.
                </li>
                <li>
                  • Opening the sharing interface does not confirm that
                  anyone received your message.
                </li>
              </ul>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}

export default EmergencySOS;
