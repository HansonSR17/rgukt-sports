import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema({
  eventName: {
    type: String,
    required: true,
    trim: true,
  },
  expiryDate: {
    type: Date,
    required: true,
  },
  sport: {
    type: String,
    required: true,
    trim: true,
  },
  sports: [
    {
      type: String,
      trim: true,
    }
  ],
  venue: {
    type: String,
    required: true,
    trim: true,
  },
  eventType:{
    type:String,
    requied:true,
    trim:true,
    enum:["South-Zone","All-India"],
  },
  applicants: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application', // Reference to applications
    }
  ],
  admin: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin', // Admin who created the event
    required: true,
  }
}, { timestamps: true });

export const Event = mongoose.model('Event', eventSchema);
