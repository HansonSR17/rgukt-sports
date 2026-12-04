import { Event } from "../models/eventSchema.js";

// CREATE Event
export const createEvent = async (req, res) => {
  try {
    const { eventName, expiryDate, sport, sports, venue, eventType } = req.body;
    const adminId = req.id; // Assumed to be set by middleware (e.g., JWT auth)

    const selectedSports = Array.isArray(sports) && sports.length > 0 
      ? sports 
      : sport 
        ? [sport] 
        : [];

    if (!eventName || !expiryDate || selectedSports.length === 0 || !venue || !eventType) {
      return res.status(400).json({
        success: false,
        message: 'All fields (eventName, expiryDate, sports, venue, eventType) are required',
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expDate = new Date(expiryDate);
    if (expDate < today) {
      return res.status(400).json({
        success: false,
        message: 'Expiry date must be today or a future date',
      });
    }

    const newEvent = new Event({
      eventName,
      expiryDate,
      sport: selectedSports.join(", "),
      sports: selectedSports,
      venue,
      eventType,
      admin: adminId,
    });

    await newEvent.save();

    return res.status(201).json({
      success: true,
      message: 'Event created successfully',
    });
  } catch (error) {
    console.error('Error creating event:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal Server Error',
    });
  }
};

// GET All Events
export const getAllEvents = async (req, res) => {
  try {
    const events = await Event.find()
      .sort({ createdAt: -1 }) // Newest first
      .populate({
        path: 'applicants',
        select: 'studentId status', // Adjust fields as needed
      });

    return res.status(200).json({
      success: true,
      message: 'Events fetched successfully',
      events,
    });
  } catch (error) {
    console.error('Error fetching events:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal Server Error',
    });
  }
};
export const getAllEventsBySport = async (req, res) => {
  try {
    const { sport } = req.params;
    const today = new Date(); // current timestamp

    let query = { expiryDate: { $gte: today } }; // always filter expired

    // if sport param is provided, add case-insensitive filter
    if (sport && sport.trim()) {
      query.sport = { $regex: `^${sport}$`, $options: "i" };
    }

    const events = await Event.find(query).sort({ expiryDate: 1 });

    // if (!events.length) {
    //   return res.status(404).json({
    //     success: false,
    //     message: sport
    //       ? `No upcoming events found for sport: ${sport}`
    //       : "No upcoming events found",
    //     events: [],
    //   });
    // }

    res.status(200).json({
      success: true,
      message: sport
        ? `Upcoming events for sport: ${sport}`
        : "Upcoming events for all sports",
      events,
    });
  } catch (error) {
    console.error("getAllEventsBySport error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching events.",
    });
  }
};
