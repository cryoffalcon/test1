import mongoose, { Schema } from "mongoose";

export type ReferralData = {
  referrer: number;
  referred: number;
  referredStatus: "registered" | "inactive",
  createdAt: number;
};

const referralSchema = new Schema<ReferralData>(
  {
    referred: Number,
    referredStatus: String,
    referrer: Number,
    createdAt: Number,
  },
  {
    timestamps: true,
  }
);

const Referral = mongoose.model("referral", referralSchema);

export default Referral;
