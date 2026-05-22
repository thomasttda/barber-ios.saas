import mongoose, { Schema, Document } from 'mongoose';

export interface IBarber extends Document {
  userId: mongoose.Types.ObjectId;
  bio?: string;
  specialties: string[];
  workingHours: {
    dayOfWeek: number; // 0-6 (domingo-sábado)
    startTime: string; // "09:00"
    endTime: string; // "18:00"
    isActive: boolean;
  }[];
  rating: number;
  totalReviews: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const BarberSchema = new Schema<IBarber>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    bio: {
      type: String,
    },
    specialties: [{
      type: String,
    }],
    workingHours: [{
      dayOfWeek: {
        type: Number,
        required: true,
        min: 0,
        max: 6,
      },
      startTime: {
        type: String,
        required: true,
      },
      endTime: {
        type: String,
        required: true,
      },
      isActive: {
        type: Boolean,
        default: true,
      },
    }],
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Barber || mongoose.model<IBarber>('Barber', BarberSchema);
