import mongoose, { Schema, Document } from "mongoose";

export interface IPageView extends Document {
  ip: string;
  userAgent?: string;
  path?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const PageViewSchema: Schema = new Schema(
  {
    ip: { type: String, required: true },
    userAgent: { type: String, default: "" },
    path: { type: String, default: "/" },
  },
  {
    timestamps: true,
  }
);

PageViewSchema.index({ createdAt: -1 });

export default mongoose.models.PageView || mongoose.model<IPageView>("PageView", PageViewSchema);
