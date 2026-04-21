import { useEffect, useState, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const stationsMock = [
  {
    id: 1,
    name: "Station A1",
    coords: [52.265, 6.793],
    total: 6,
    occupied: 6,
    predicted: 0,
    demand: "High",
    incoming: 0,
  },
  {
    id: 2,
    name: "Station B2",
    coords: [52.27, 6.81],
    total: 4,
    occupied: 2,
    predicted: 0,
    demand: "Low",
    incoming: 0,
  },
  {
    id: 3,
    name: "Station C3",
    coords: [52.26, 6.78],
    total: 8,
    occupied: 0,
    predicted: 0,
    demand: "Medium",
    incoming: 0,
  },
];

export default function App() {
  const [selected, setSelected] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [stations, setStations] = useState(stationsMock);
  const mapRef = useRef(null);
  const markersRef = useRef([]);

  useEffect(() => {
    const map = L.map("map").setView([52.265, 6.8], 13);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;

    // Clear old markers
    markersRef.current.forEach(marker => mapRef.current.removeLayer(marker));
    markersRef.current = [];

    stations.forEach((station) => {
      let color = "red";
      if (station.occupied < station.total) color = "green";
      if (station.predicted > 0 && station.occupied === station.total)
        color = "orange";

      const marker = L.circleMarker(station.coords, {
        radius: 10,
        color,
        fillColor: color,
        fillOpacity: 0.8,
      }).addTo(mapRef.current);

      const availability = station.occupied < station.total ? "Available now" : station.predicted > 0 ? `Available in ~${station.predicted} min` : "Available in ~10 min";
      marker.bindPopup(`<b>${station.name}</b><br>${availability}`);

      marker.on("click", () => {
        setSelected(station);
        setIsOpen(true);
      });

      markersRef.current.push(marker);
    });
  }, [stations]);

  return (
    <div style={{ height: "100vh", width: "100vw", position: "relative", overflow: "hidden" }}>
      <div id="map" style={{ height: "100%", width: "100%" }} />

      {selected && (
        <div
          style={{
            position: "fixed",
            bottom: 0,
            left: 0,
            right: 0,
            maxHeight: "45vh",
            background: "rgba(255,255,255,0.85)",
            border: "1px solid #f0f0f0",
            borderBottom: "none",
            borderTopLeftRadius: "20px",
            borderTopRightRadius: "20px",
            boxShadow: "0 -2px 10px rgba(0,0,0,0.1)",
            padding: "20px",
            zIndex: 1000,
            overflowY: "auto",
            transform: isOpen ? "translateY(0)" : "translateY(100%)",
            transition: "transform 0.3s ease-in-out",
          }}
        >
  {/* Drag handle (makes it feel mobile) */}
  <div
    style={{
      width: "50px",
      height: "6px",
      background: "#e0e0e0",
      borderRadius: "10px",
      margin: "0 auto 16px",
    }}
  />

  <h3 style={{ marginBottom: "8px", fontWeight: "500" }}>{selected.name}</h3>

  <p style={{ borderBottom: "1px solid #f0f0f0", paddingBottom: "8px", marginBottom: "12px", fontSize: "14px", color: "#666" }}>{selected.occupied}/{selected.total} chargers occupied</p>

  <p style={{ fontWeight: "500", marginBottom: "8px" }}>
    {selected.occupied < selected.total
      ? "Available now"
      : selected.predicted > 0
      ? `Available in ~${selected.predicted} min`
      : "Available in ~10 min"}
  </p>

  <p style={{ fontSize: "14px", marginBottom: "4px" }}>Demand: {selected.occupied === selected.total ? "High" : selected.incoming > 5 ? "High" : selected.incoming >= 3 ? "Medium" : "Low"}</p>
  <p style={{ fontSize: "14px", color: "#666" }}>{selected.incoming} drivers heading here</p>

  <button
    onClick={() => {
      setStations(prev => prev.map(s => {
        if (s.id === selected.id) {
          const updated = {...s, incoming: s.incoming + 1};
          setSelected(updated);
          return updated;
        }
        return s;
      }));
    }}
    style={{
      marginTop: "12px",
      padding: "16px",
      width: "100%",
      background: "black",
      color: "white",
      border: "none",
      borderRadius: "12px",
      fontSize: "16px",
    }}
  >
    Navigate
  </button>

  <button
    onClick={() => {
      setSelected(null);
      setIsOpen(false);
    }}
    style={{
      marginTop: "8px",
      width: "100%",
      padding: "16px",
      background: "white",
      color: "black",
      border: "1px solid black",
      borderRadius: "12px",
      fontSize: "16px",
    }}
  >
    Close
  </button>
</div>
      )}
    </div>
  );
}