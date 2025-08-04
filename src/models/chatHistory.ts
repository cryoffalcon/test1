import mongoose from "mongoose";

const { Schema } = mongoose;

const chatHistorySchema = new Schema<{
  chatId: number;
  role: "seller" | "buyer";
  caption: string;
  file: string;
  orderId: string;
  to: number;
  message: string;
  time: number;
}>(
  {
    chatId: Number,
    caption: String,
    file: String,
    orderId: String,
    message: String,
    to: Number,
    role: String,
    time: Number,
  },
  { timestamps: true }
);

const ChatHisotry = mongoose.model("ChatHistory", chatHistorySchema);
export default ChatHisotry;
