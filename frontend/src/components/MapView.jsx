import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";

export default function MapView({ markers, height = "250px", zoom = 12 }) {
  const points = markers.filter((m) => Array.isArray(m.position)
    && m.position.length === 2 && m.position.every(Number.isFinite)
    && Math.abs(m.position[0]) <= 180 && Math.abs(m.position[1]) <= 90);
  let centre = [33.5731, -7.5898];
  if (points.length > 0) {
    centre = [points[0].position[1], points[0].position[0]];
  }

  return (
    <MapContainer center={centre} zoom={zoom} style={{ height: height, width: "100%" }}>
      <TileLayer
        attribution="&copy; OpenStreetMap"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {points.map((m, i) => (
        <Marker key={i} position={[m.position[1], m.position[0]]}>
          <Popup>{m.label}</Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
