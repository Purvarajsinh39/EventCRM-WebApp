import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: true
    },
    orgName: {
        type: String,
        required: function () { return this.role === 'organizer'; }
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    mobile: {
        type: String,
        required: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['organizer', 'scanner'],
        required: true
    },
    orgCode: {
        type: String,
        required: true,
        index: true
    },
    organizerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: function () { return this.role === 'scanner'; }
    },
    isEmailVerified: {
        type: Boolean,
        default: false
    },
    isApproved: {
        type: Boolean,
        default: function () { return this.role === 'organizer'; } // Organizer doesn't need approval, scanner does
    },
    isDelete: {
        type: Boolean,
        default: false
    },
    passwordResetTokenVersion: {
        type: Number,
        default: 0
    }
}, { 
    timestamps: true,
    collection: "users"
});

// Wait, the instructions say isApproved is false initially for scanner. So default false is fine, we can explicitly set it for scanner.
// Actually, let's keep it simple.
userSchema.path('isApproved').default(false);

const User = mongoose.model("User", userSchema);
export default User;
