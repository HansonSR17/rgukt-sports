import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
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
      yearOfPassingPuc: { type: String, required: true, trim: true }, // MM-YYYY format
      presentStudying: { type: String, required: true },
      branch: { type: String, required: true },
      durationOfCourse: { type: String, required: true },
      dateOfJoiningUniversity: { type: Date, required: true },
      dateOfJoiningBtech: { type: Date, required: true },
      numOfPrevParticipations: { type: Number, required: true },
      mobileNumber: { type: String, required: true },
      email: { type: String, required: true, trim: true },
    },
    aadharFile: {
      url: String,
    },
    pucCertificateFile: {
      url: String,
    },
    photo: {
      public_id: String,
      url: String,
    },
    status:{
      type:String,
      enum:["pending","accepted","rejected"],
    },
    handleHOD:{
      type:Boolean,
      default:false,
    },
    issueGrade:{
      type:String,
      enum:["Gold","Silver","Bronze","Winner","Runner","Participation",""],
      default:"",
    }
  },
  { timestamps: true }
);

export const Application = mongoose.model("Application", applicationSchema);

