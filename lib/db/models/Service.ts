import mongoose, { Schema, Document } from 'mongoose';

export interface IService extends Document {
  name: string;
  description?: string;
  duration: number; // em minutos
  price: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ServiceSchema = new Schema<IService>(
  {
    name: {
      type: String,
      required: [true, 'Nome do serviço é obrigatório'],
    },
    description: {
      type: String,
    },
    duration: {
      type: Number,
      required: [true, 'Duração é obrigatória'],
      min: 15,
    },
    price: {
      type: Number,
      required: [true, 'Preço é obrigatório'],
      min: 0,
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

export default mongoose.models.Service || mongoose.model<IService>('Service', ServiceSchema);
