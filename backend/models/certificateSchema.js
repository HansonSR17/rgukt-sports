// models/certificateSchema.js
import mongoose from "mongoose";

const certificateSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },
    details: {
      fullName: { type: String, required: true, trim: true },
      fatherName: { type: String, required: true, trim: true },
      motherName: { type: String, required: true, trim: true },
      collegeName: { type: String, required: true, trim: true },
      collegeId: { type: String, required: true, trim: true },
      dateOfBirth: { type: Date, required: true },
      yearOfPassingPuc: { type: String, required: true, trim: true },
      presentStudying: { type: String, required: true },
      branch: { type: String, required: true },
      durationOfCourse: { type: String, required: true },
      dateOfJoiningUniversity: { type: Date, required: true },
      dateOfJoiningBtech: { type: Date, required: true },
      numOfPrevParticipations: { type: Number, required: true },
      mobileNumber: { type: String, required: true },
      email: { type: String, required: true, trim: true },
    },
    certificateType:{
      type:String,
      enum:["Gold","Silver","Bronze","Winner","Runner","Participation"],
      default:"Participation",
    },
  },
  { timestamps: true }
);

export const Certificate = mongoose.model("Certificate", certificateSchema);
