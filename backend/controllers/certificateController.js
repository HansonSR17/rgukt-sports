// controllers/certificateController.js
import { Certificate } from "../models/certificateSchema.js";
import { Application } from "../models/applicationSchema.js";


export const createCertificate = async (req, res) => {
  try {
    const { applicationId, certificateType } = req.body;

    // Validate certificateType
    const allowedTypes = ["Gold", "Silver", "Bronze", "Winner", "Runner", "Participation"];
    if (!allowedTypes.includes(certificateType)) {
      return res.status(400).json({
        success: false,
        message: `Invalid certificate type. Allowed: ${allowedTypes.join(", ")}`,
      });
    }

    // 1. Fetch application by ID
    const application = await Application.findById(applicationId);
    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    // 2. Mark application with issued grade
    application.issueGrade = certificateType;
    await application.save();

    // 3. Create or update certificate with type
    let certificate = await Certificate.findOne({
      studentId: application.studentId,
      eventId: application.eventId,
      certificateType,
    });

    if (!certificate) {
      certificate = new Certificate({
        studentId: application.studentId,
        eventId: application.eventId,
        details: application.details,
        certificateType,
      });
      await certificate.save();
    }

    res.status(201).json({
      success: true,
      message: `Certificate (${certificateType}) issued successfully`,
      certificate,
    });
  } catch (err) {
    console.error("Certificate creation failed:", err);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const getCertificates = async (req, res) => {
  try {
    const certificates = await Certificate.find()
      .populate("eventId")
      .populate("studentId")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      certificates: certificates || [],
    });
  } catch (error) {
    console.error("Error fetching all certificates:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const getCertificatesByStudentId = async (req, res) => {
  try {
    const { studentId } = req.params;

    if (!studentId) {
      return res.status(400).json({
        success: false,
        message: "Student ID is required in the parameters.",
      });
    }

    const certificates = await Certificate.find({ studentId })
      .populate("eventId")
      .sort({ createdAt: -1 }); //  latest first

    if (!certificates || certificates.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No certificates found for the provided student ID.",
      });
    }

    return res.status(200).json({
      success: true,
      certificates,
    });
  } catch (error) {
    console.error("Error fetching certificates:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error while fetching certificates.",
    });
  }
};