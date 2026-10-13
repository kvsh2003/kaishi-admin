import mongoose, { Schema, Document } from "mongoose";

export interface IUiDesign extends Document {
  title: string;
  subtitle: string;
  category: string;
  image: string;
  imagePublicId: string;
  description: string;
  link: string;
  tags: string[];
  createdAt?: Date;
  updatedAt?: Date;
}

const UiDesignSchema: Schema = new Schema(
  {
    title: { type: String, required: true },
    subtitle: { type: String, required: true },
    category: { type: String, required: true, default: "Mobile UI" },
    image: { type: String, required: true },
    imagePublicId: { type: String, required: true },
    description: { type: String, default: "" },
    link: { type: String, default: "#" },
    tags: { type: [String], default: [] },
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

export default mongoose.models.UiDesign || mongoose.model<IUiDesign>("UiDesign", UiDesignSchema);
