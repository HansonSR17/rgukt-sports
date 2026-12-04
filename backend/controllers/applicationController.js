
import { Application } from "../models/applicationSchema.js";
import { Certificate } from "../models/certificateSchema.js";
import { Event } from "../models/eventSchema.js";
import { Admin } from "../models/adminSchema.js";
import getDataUri from "../utils/datauri.js";
import cloudinary from "../utils/cloudinary.js";

/**
 * Create an application with personal details and uploads.
 */
export const createApplication = async (req, res) => {
  try {
    const studentId = req.id;
    const eventId = req.params.id;

    // Parse the JSON string sent in 'details' field
    let details;
    try {
      details = JSON.parse(req.body.details);
    } catch (e) {
      return res.status(400).json({
        success: false,
        message: "Invalid JSON in details field",
      });
    }

    const {
      fullName,
      fatherName,
      motherName,
      collegeName,
      collegeId,
      dateOfBirth,
      yearOfPassingPuc,
      presentStudying,
      branch,
      durationOfCourse,
      dateOfJoiningUniversity,
      dateOfJoiningBtech,
      numOfPrevParticipations,
      mobileNumber,
      email,
    } = details;

    // Check required fields
    if (
      !fullName ||
      !fatherName ||
      !motherName ||
      !collegeName ||
      !collegeId ||
      !dateOfBirth ||
      !yearOfPassingPuc ||
      !presentStudying ||
      !branch ||
      !durationOfCourse ||
      !dateOfJoiningUniversity ||
      !dateOfJoiningBtech ||
      !numOfPrevParticipations ||
      !mobileNumber ||
      !email
    ) {
      return res.status(400).json({
        success: false,
        message: "Missing required personal detail fields",
      });
    }

    // Check files existence
    const aadharFile = req.files?.aadhar?.[0];
    const pucCertFile = req.files?.pucCertificate?.[0];
    const photoFile = req.files?.photo?.[0];

    if (!aadharFile || !pucCertFile || !photoFile) {
      return res.status(400).json({
        success: false,
        message: "All files (Aadhar, PUC Certificate, Photo) are required",
      });
    }

    // Convert files to Data URI for cloudinary
    const aadharFileUri = getDataUri(aadharFile);
    const pucCertFileUri = getDataUri(pucCertFile);
    const photoFileUri = getDataUri(photoFile);

    // Upload to Cloudinary
    // Upload to Cloudinary with correct resource_type
    // Determine MIME type based on extension

    // Upload Aadhar
    // const aadharUpload = await cloudinary.uploader.upload(aadharFileUri.content)
    const aadharUpload = await cloudinary.uploader.upload(aadharFileUri.content);


    // Upload PUC
    // const pucUpload = await cloudinary.uploader.upload(pucCertFileUri.content)
    const pucUpload = await cloudinary.uploader.upload(pucCertFileUri.content);


    // Upload Photo (always image)
    const photoUpload = await cloudinary.uploader.upload(photoFileUri.content, {
      resource_type: "image",
      use_filename: true
    });



    // Save application to DB
    const newApplication = new Application({
      studentId,
      eventId,
      details: {
        fullName,
        fatherName,
        motherName,
        collegeName,
        collegeId,
        dateOfBirth,
        yearOfPassingPuc,
        presentStudying,
        branch,
        durationOfCourse,
        dateOfJoiningUniversity,
        dateOfJoiningBtech,
        numOfPrevParticipations,
        mobileNumber,
        email,
      },
      aadharFile: {
        
        url: aadharUpload.secure_url,
      },
      pucCertificateFile: {

        url: pucUpload.secure_url,
      },
      photo: {
        public_id: photoUpload.public_id,
        url: photoUpload.secure_url,
      },
      status: "pending"
    });

    await newApplication.save();

    await Event.findByIdAndUpdate(eventId, {
      $push: { applicants: newApplication._id }
    });


    return res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      newApplication,
    });
  } catch (err) {
    console.error("Error submitting application:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
// GET Applications for Secretary (Only applications sent by HOD with handleHOD: true)
export const getApplicationsByEvent = async (req, res) => {
  try {
    const eventId = req.params.id;

    // Secretary only views applications that have been forwarded by HODs (handleHOD: true)
    const applications = await Application.find({ eventId, handleHOD: true })
      .populate("eventId")
      .populate("studentId");

    return res.status(200).json({
      message: "Applications forwarded to Secretary fetched successfully",
      success: true,
      applications: applications || [],
    });
  } catch (err) {
    console.error("Error fetching applications for Secretary:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const updateHandleHOD = async (req, res) => {
  try {
    const applicationId = req.params.id;

    const application = await Application.findByIdAndUpdate(
      { _id: applicationId },
      { $set: { handleHOD: true } },
      { new: true } // Return the updated document
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Application successfully sent to Sports Board Secretary",
      application,
    });
  } catch (err) {
    console.error("Error forwarding application to Secretary:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Update application status (accepted/rejected) and create certificate
export const updateApplicationStatusAndCertify = async (req, res) => {
  try {
    const applicationId = req.params.id;
    const { status } = req.body;

    if (!["accepted", "rejected", "pending"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status value. Allowed values: accepted, rejected, pending.",
      });
    }

    // Update application and populate student & event
    const application = await Application.findByIdAndUpdate(
      applicationId,
      { $set: { status } },
      { new: true }
    ).populate("studentId").populate("eventId");

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    // If accepted by Sports Board Secretary, generate certificate automatically
    if (status === "accepted") {
      try {
        const studentObjId = application.studentId?._id || application.studentId;
        const eventObjId = application.eventId?._id || application.eventId;

        if (studentObjId && eventObjId) {
          const existingCertificate = await Certificate.findOne({
            studentId: studentObjId,
            eventId: eventObjId,
          });

          if (!existingCertificate) {
            const rawDetails = application.details || {};
            const detailsObj = {
              fullName: rawDetails.fullName || "N/A",
              fatherName: rawDetails.fatherName || "N/A",
              motherName: rawDetails.motherName || "N/A",
              collegeName: rawDetails.collegeName || "N/A",
              collegeId: rawDetails.collegeId || "N/A",
              dateOfBirth: rawDetails.dateOfBirth ? new Date(rawDetails.dateOfBirth) : new Date(),
              yearOfPassingPuc: rawDetails.yearOfPassingPuc || "N/A",
              presentStudying: rawDetails.presentStudying || "N/A",
              branch: rawDetails.branch || "N/A",
              durationOfCourse: rawDetails.durationOfCourse || "N/A",
              dateOfJoiningUniversity: rawDetails.dateOfJoiningUniversity ? new Date(rawDetails.dateOfJoiningUniversity) : new Date(),
              dateOfJoiningBtech: rawDetails.dateOfJoiningBtech ? new Date(rawDetails.dateOfJoiningBtech) : new Date(),
              numOfPrevParticipations: typeof rawDetails.numOfPrevParticipations === "number" ? rawDetails.numOfPrevParticipations : 0,
              mobileNumber: rawDetails.mobileNumber || "N/A",
              email: rawDetails.email || "N/A",
            };

            await Certificate.create({
              studentId: studentObjId,
              eventId: eventObjId,
              details: detailsObj,
              certificateType: application.issueGrade || "Participation",
            });
            console.log(`[Certificate] Generated certificate for student ${studentObjId} in event ${eventObjId}`);
          }
        }
      } catch (certError) {
        console.error("Certificate Generation Exception:", certError);
      }
    }

    return res.status(200).json({
      success: true,
      message: `Application status updated to '${status}'`,
      application,
    });
  } catch (err) {
    console.error("Error updating application status:", err);
    return res.status(500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
};

// GET Applications for HOD (Campus-specific applications submitted by students)
export const getApplicationsByEventAndHandleHOD = async (req, res) => {
  try {
    const eventId = req.params.id;
    const adminId = req.id;

    let filter = { eventId };

    // If caller is an HOD (admin1), filter applications matching their campus
    if (adminId) {
      const hodAdmin = await Admin.findById(adminId);
      if (hodAdmin && hodAdmin.role === "admin1" && hodAdmin.college) {
        const campusKeyword = hodAdmin.college.replace(/^(RGUKT|IIIT)\s*/i, "").trim();
        if (campusKeyword) {
          filter["details.collegeName"] = { $regex: new RegExp(campusKeyword, "i") };
        }
      }
    }

    const applications = await Application.find(filter)
      .populate("eventId")
      .populate("studentId");

    return res.status(200).json({
      success: true,
      message: "Campus applications fetched successfully for HOD",
      applications: applications || [],
    });
  } catch (err) {
    console.error("Error fetching HOD applications:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const getAcceptedApplicationsByCollegeId = async (req, res) => {
  try {
    const { collegeId } = req.body;

    if (!collegeId) {
      return res.status(400).json({ message: "collegeId is required" });
    }

    // Find all accepted applications with matching collegeId and populate eventId
    const applications = await Application.find({
      status: "accepted",
      "details.collegeId": collegeId,
    }).populate("eventId");

    return res.status(200).json({ applications });
  } catch (error) {
    console.error("Error fetching applications:", error);
    return res.status(500).json({ message: "Server error" });
  }
};