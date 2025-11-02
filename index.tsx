import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';

// --- Localization Strings ---
const strings = {
  ar: {
    app_title: "ParkEase - لقى طوموبيلتك",
    save_spot_button: "سجل بلاصتك",
    find_car_button: "لقى طوموبيلتي",
    save_new_spot_button: "سجل بلاصة جديدة",
    spot_saved_at: "تم التسجيل في",
    no_spot_saved: "ما مسجل تا بلاصة",
    getting_location: "كنقلبو على بلاصتك...",
    error_location: "ماقدرناش نحددو بلاصتك. تأكد من تفعيل GPS.",
    coordinates: "الإحداثيات",
    toggle_language: "Switch to English"
  },
  en: {
    app_title: "ParkEase - Find Your Car",
    save_spot_button: "Save Parking Spot",
    find_car_button: "Find My Car",
    save_new_spot_button: "Save a New Spot",
    spot_saved_at: "Spot saved at",
    no_spot_saved: "No spot saved yet",
    getting_location: "Getting your location...",
    error_location: "Could not retrieve location. Please enable GPS.",
    coordinates: "Coordinates",
    toggle_language: "بدل للعربية"
  }
};

// --- Type Definition ---
interface ParkingSpot {
  latitude: number;
  longitude: number;
  timestamp: number;
}

const App: React.FC = () => {
  const [language, setLanguage] = useState<'en' | 'ar'>('en');
  const [savedSpot, setSavedSpot] = useState<ParkingSpot | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const t = strings[language];

  // Load saved spot from localStorage on initial render
  useEffect(() => {
    try {
        const storedSpot = localStorage.getItem('parkEaseSpot');
        if (storedSpot) {
          setSavedSpot(JSON.parse(storedSpot));
        }
    } catch (e) {
        console.error("Failed to parse spot from localStorage", e);
    }
  }, []);

  const saveCurrentLocation = () => {
    setIsLoading(true);
    setError(null);
    if (!navigator.geolocation) {
      setError(t.error_location);
      setIsLoading(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const newSpot: ParkingSpot = {
          latitude,
          longitude,
          timestamp: new Date().getTime(),
        };
        setSavedSpot(newSpot);
        localStorage.setItem('parkEaseSpot', JSON.stringify(newSpot));
        setIsLoading(false);
      },
      () => {
        setError(t.error_location);
        setIsLoading(false);
      }
    );
  };

  const findMyCar = () => {
    if (savedSpot) {
      const { latitude, longitude } = savedSpot;
      // Use Google Maps for walking directions. This works on both Android and iOS (web).
      const url = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}&travelmode=walking`;
      window.open(url, '_blank');
    }
  };
  
  const toggleLanguage = () => {
      setLanguage(prev => prev === 'en' ? 'ar' : 'en');
  }

  const renderStatus = () => {
    if (isLoading) {
      return <p className="loader">{t.getting_location}</p>;
    }
    if (error) {
      return <p className="placeholder">{error}</p>;
    }
    if (savedSpot) {
      return (
        <>
          <p className="timestamp">{t.spot_saved_at}</p>
          <p>{new Date(savedSpot.timestamp).toLocaleString()}</p>
          <p className="coords">
            {t.coordinates}: {savedSpot.latitude.toFixed(4)}, {savedSpot.longitude.toFixed(4)}
          </p>
        </>
      );
    }
    return <p className="placeholder">{t.no_spot_saved}</p>;
  };

  return (
    <div className="app-container" dir={language === 'ar' ? 'rtl' : 'ltr'}>
        <div>
            <h1>{t.app_title}</h1>
            <div className="status-card">
                {renderStatus()}
            </div>
        </div>

        <div className="actions">
            {savedSpot ? (
                <>
                    <button className="btn btn-find" onClick={findMyCar}>
                        {t.find_car_button}
                    </button>
                    <button className="btn btn-primary" onClick={saveCurrentLocation}>
                        {t.save_new_spot_button}
                    </button>
                </>
            ) : (
                <>
                    <button className="btn btn-primary" onClick={saveCurrentLocation}>
                        {t.save_spot_button}
                    </button>
                    <button className="btn btn-find" disabled>
                        {t.find_car_button}
                    </button>
                </>
            )}
             <button className="btn btn-secondary" onClick={toggleLanguage} style={{marginTop: '20px'}}>
                {t.toggle_language}
            </button>
        </div>
    </div>
  );
};

const container = document.getElementById('root');
const root = createRoot(container!);
root.render(<App />);