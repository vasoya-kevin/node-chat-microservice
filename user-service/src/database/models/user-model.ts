import mongoose, { Schema, Document } from "mongoose";
import validator from 'validator'

export interface IUser extends Document {
    name: string,
    email: string,
    password: string,
    createdAt: Date,
    updatedAt: Date
}

const UserSchema: Schema = new Schema(
    {
        name: {
            type: String,
            trim: true,
            minLength: 3,
            required: [true, "Name must be required."],
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            validate: [validator.isEmail, "Please provide a valid email address."]
        },
        password: {
            type: String,
            trim: false,
            required: [true, "Password must be provided."],
            minLegth: 8
        },

    },
    {
        timestamps: true
    }
)

const User = mongoose.model<IUser>("User", UserSchema);
export default User;