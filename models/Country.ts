import { Schema, model, models } from "mongoose";

export interface ICountry {
  code: string;
  name: string;
  flagEmoji: string;
  votes: number;
  totalAmountUsd: number;
  lastVotedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const CountrySchema = new Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      minlength: 2,
      maxlength: 2,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    flagEmoji: {
      type: String,
      default: "",
    },
    votes: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
      index: -1,
    },
    totalAmountUsd: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    lastVotedAt: {
      type: Date,
      default: null,
      index: -1,
    },
  },
  {
    timestamps: true,
  }
);

CountrySchema.index({ votes: -1, lastVotedAt: -1, name: 1 });

export default models.Country || model("Country", CountrySchema);
