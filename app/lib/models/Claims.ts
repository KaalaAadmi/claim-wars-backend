import { Schema, model, models } from "mongoose";
const claimsSchema = new Schema(
  {
    userId: { type: String, required: true },
    description: { type: String, required: true },
    date: { type: Date, required: true },
    amount: { type: Number, required: true },
    currency: { type: String, required: true },
    category: { type: String, required: true },
    receiptUrl: { type: String, required: true },
    summary: { type: String, required: true },
  },
  {
    timestamps: true,
  }
);

const Claim = models.Claim || model("Claim", claimsSchema);
export default Claim;
