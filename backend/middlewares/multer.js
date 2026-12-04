import multer from "multer";

const storage = multer.memoryStorage();
export const singleUpload = multer({storage}).single("file");
export const applicationUpload = multer({ storage }).fields([
  { name: "aadhar", maxCount: 1 },
  { name: "pucCertificate", maxCount: 1 },
  { name: "photo", maxCount: 1 },
]);