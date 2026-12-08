import mongoose from "mongoose";

const geoPointSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["Point"], required: true, default: "Point" },
    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator: function (c) {
          return (
            c.length === 2 &&
            c[0] >= -180 && c[0] <= 180 &&
            c[1] >= -90 && c[1] <= 90
          );
        },
        message: "coordinates doit être [longitude, latitude] valides",
      },
    },
  },
  { _id: false }
);

export default geoPointSchema;