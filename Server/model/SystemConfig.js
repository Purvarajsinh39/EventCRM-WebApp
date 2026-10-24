import mongoose from "mongoose";

const systemConfigSchema = new mongoose.Schema({
  key: {
    type: String,
    required: true,
    unique: true,
    default: "ai_provider"
  },
  provider: {
    type: String,
    enum: ["gemini", "ngrok", "local", "nvidia", "disabled"],
    default: "gemini"
  },
  ngrokBaseUrl: {
    type: String,
    default: ""
  },
  localBaseUrl: {
    type: String,
    default: "http://127.0.0.1:8080/v1"
  },
  model: {
    type: String,
    default: ""
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  }
}, {
  timestamps: true,
  collection: "system_configs"
});

export const SystemConfig = mongoose.model("SystemConfig", systemConfigSchema);
