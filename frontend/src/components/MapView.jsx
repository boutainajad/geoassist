import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";

export default function MapView({ markers, height = "250px" }) {
  let centre = [33.5731, -7.5898];
  if (markers.length > 0) {
    centre = [markers[0].position[1], markers[0].position[0]];
  }

  return (
    <MapContainer center={centre} zoom={12} style={{ height: height, width: "100%" }}>
      <TileLayer
        attribution="&copy; OpenStreetMap"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {markers.map((m, i) => (
        <Marker key={i} position={[m.position[1], m.position[0]]}>
          <Popup>{m.label}</Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}