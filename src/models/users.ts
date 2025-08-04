import mongoose from "mongoose";

const { Schema } = mongoose;

const userSchema = new Schema<{
  first_name: string;
  last_name: string;
  username?: string;
  email: string;
  role: "seller" | "buyer";
  fiatRate: number;
  exAmount: number;
  id: number;
  payment_options: number[];
  countries: string[];
  permission: {
    type: String,
    default: "user"
  };
  balance: number;
  status: "active" | "blocked";
  referrals: number;
  referredEarning: number;
  point: number;
  location: string;
}>(
  {
    first_name: String,
    last_name: String,
    username: String,
    email: String,
    role: String,
    fiatRate: Number,
    countries: [String],
    exAmount: Number,
    payment_options: [Number],
    referrals: Number,
    id: {
      type: Number,
      required: true,
      unique: true,
    },
    balance: Number,
    referredEarning: Number,
    status: String,
    point: Number,
    location: String,
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);
export default User;
