import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";

function ClickHandler({ onPick }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lng, e.latlng.lat);
    },
  });
  return null;
}

export default function MapPicker({ position, onChange }) {
  return (
    <MapContainer center={[33.5731, -7.5898]} zoom={11} style={{ height: "300px", width: "100%" }}>
      <TileLayer
        attribution="&copy; OpenStreetMap"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ClickHandler onPick={(lng, lat) => onChange([lng, lat])} />
      {position && <Marker position={[position[1], position[0]]} />}
    </MapContainer>
  );
}