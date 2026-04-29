import React, { useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

function MapaTFG() {
  const [puntos, setPuntos] = useState([]);

  // Esta función detecta cuando haces clic en el mapa
  const ComponenteClic = () => {
    useMapEvents({
      click: async (e) => {
        const { lat, lng } = e.latlng;
        console.log(`Clic en: ${lat}, ${lng}`);
        
        try {
          // Conectamos con servidor de Python (puerto 5001)
          const response = await fetch(`http://localhost:5001/obtener_isocrona?lat=${lat}&lon=${lng}`);
          const data = await response.json();
          console.log("Datos recibidos:", data); // con esto vemos si hay fallos aqui
          setPuntos(data.puntos); // Guardamos los puntos de la malla
        } catch (error) {
          console.error("Error conectando con el backend:", error);
        }
      },
    });
    return null
  };

  return (
    <div style={{ height: "100vh", width: "100%" }}>
      <MapContainer 
        center={[39.4697, -0.3774]} // Coordenadas de Valencia
        zoom={13} 
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <ComponenteClic />
        
        {puntos.map((p, idx) => {
            // 1. Definimos la variable de color
            let colorPunto = "";

            // 2. Clasificación por tiempos de viaje (Bus + Caminata)
            if (p.tiempo <= 10) {
              colorPunto = "#2ecc71"; // VERDE: Muy accesible (0-10 min)
            } else if (p.tiempo <= 20) {
              colorPunto = "#f1c40f"; // AMARILLO: Accesibilidad media (11-20 min)
            } else if (p.tiempo <= 30) {
              colorPunto = "#e74c3c"; // ROJO: Límite de accesibilidad (21-30 min)
            } else {
              colorPunto = "gray"; // dibujamos en gris los puntos que superen los 30 min
            }


          return (
            <CircleMarker 
              key={idx} 
              center={[p.lat, p.lon]} 
              radius={6} 
              fillColor={colorPunto}
              color="white"     
              weight={1}
              fillOpacity={0.8}
            />
          );
        })}
      </MapContainer>
    </div>
  );
}

export default MapaTFG;