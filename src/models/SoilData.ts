import mongoose, { Document, Schema } from 'mongoose';

// Define the SoilData interface
export interface ISoilData extends Document {
  moisture: number;
  temperature: number;
  humidity: number;
  createdAt: Date;
}

// Define the SoilData schema
const soilDataSchema = new Schema<ISoilData>(
  {
    moisture: {
      type: Number,
      required: [true, 'Soil moisture is required'],
      min: [0, 'Moisture cannot be negative'],
      max: [100, 'Moisture cannot exceed 100%']
    },
    temperature: {
      type: Number,
      required: [true, 'Soil temperature is required'],
      min: [-50, 'Temperature cannot be below -50°C'],
      max: [100, 'Temperature cannot exceed 100°C']
    },
    humidity: {
      type: Number,
      required: [true, 'Air humidity is required'],
      min: [0, 'Humidity cannot be negative'],
      max: [100, 'Humidity cannot exceed 100%']
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    collection: 'soildata' // Explicitly set collection name
  }
);

// Add indexes for better query performance
soilDataSchema.index({ createdAt: -1 }); // Most recent data first
soilDataSchema.index({ moisture: 1 });
soilDataSchema.index({ temperature: 1 });
soilDataSchema.index({ humidity: 1 });

// Create and export the model
const SoilData = mongoose.models.SoilData || mongoose.model<ISoilData>('SoilData', soilDataSchema);

export default SoilData;
