import mongoose, { Schema, Document } from 'mongoose';

export interface IPayment extends Document {
  appointmentId: mongoose.Types.ObjectId;
  amount: number;
  method: 'dinheiro' | 'cartao_credito' | 'cartao_debito' | 'pix' | 'outro';
  status: 'pendente' | 'pago' | 'cancelado' | 'reembolsado';
  paidAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    appointmentId: {
      type: Schema.Types.ObjectId,
      ref: 'Appointment',
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    method: {
      type: String,
      enum: ['dinheiro', 'cartao_credito', 'cartao_debito', 'pix', 'outro'],
      required: true,
    },
    status: {
      type: String,
      enum: ['pendente', 'pago', 'cancelado', 'reembolsado'],
      default: 'pendente',
    },
    paidAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

PaymentSchema.index({ appointmentId: 1 });
PaymentSchema.index({ status: 1, createdAt: -1 });

export default mongoose.models.Payment || mongoose.model<IPayment>('Payment', PaymentSchema);
