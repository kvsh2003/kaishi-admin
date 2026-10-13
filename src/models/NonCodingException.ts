import mongoose, { Schema, Document } from "mongoose";

export interface INonCodingException extends Document {
  employeeId: string;
  employeeEmail: string;
  employeeName: string;
  reason: string;
  workDate: string;  // YYYY-MM-DD in Asia/Colombo
  status: "PENDING" | "APPROVED" | "REJECTED";
  adminRemark?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const NonCodingExceptionSchema: Schema = new Schema(
  {
    employeeId: { type: String, required: true, index: true },
    employeeEmail: { type: String, required: true, index: true },
    employeeName: { type: String, required: true },
    reason: { type: String, required: true },
    workDate: { type: String, required: true, index: true },
    status: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED"],
      default: "PENDING",
      index: true,
    },
    adminRemark: { type: String, default: "" },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret: any) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

if (process.env.NODE_ENV === "development" && mongoose.models.NonCodingException) {
  delete mongoose.models.NonCodingException;
}

export default mongoose.models.NonCodingException ||
  mongoose.model<INonCodingException>("NonCodingException", NonCodingExceptionSchema);
