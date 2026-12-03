import mongoose from "mongoose"; 
import bcrypt from "bcrypt";

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required() { return this.isNew && !this.githubSubject; } },
  githubSubject: { type: String, unique: true, sparse: true, select: false },
  roleType: { type: String, default: "user", enum: ["user", "admin"] },
  username: { type: String, unique: true, sparse: true, lowercase: true, trim: true, maxlength: 40 },
  displayName: { type: String, trim: true, maxlength: 80 },
  avatar: String,
  bio: { type: String, trim: true, maxlength: 500 },
  headline: { type: String, trim: true, maxlength: 160 },
  location: { type: String, trim: true, maxlength: 120 },
  website: String,
  github: String,
  linkedin: String,
  candidateProfileVisible: { type: Boolean, default: false },
  openToOpportunities: { type: Boolean, default: false },
  reputation: { type: Number, default: 0 },
  followersCount: { type: Number, default: 0 },
  followingCount: { type: Number, default: 0 },
  onboarding: {
    intents: { type: [{ type: String, enum: ["learn", "help", "jobs"] }], default: [] },
    completedAt: { type: Date, default: null },
    skippedAt: { type: Date, default: null },
  },
}, { timestamps: true });

userSchema.pre("save", async function (next) {
  if (!this.password || !this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.isPasswordCorrect = async function (password) {
  if (!this.password || typeof password !== "string") return false;
  return bcrypt.compare(password, this.password);
};

const User = mongoose.model("User", userSchema);
export default User;
