// backend/scripts/uploadImages.js
//
// Uploads local images to Cloudinary AND saves them in MongoDB, which is what
// the Gallery page, the sport pages and the home banner actually read from.
//
// Folder layout (create it inside backend/):
//   images_to_upload/
//     Fencing/     match-day-2024.jpg ...
//     Cricket/     ...
//     banners/     campus-banner.jpg ...   (home page slider)
//
// Run from the backend folder:
//   node scripts/uploadImages.js --dry     (preview only, uploads nothing)
//   node scripts/uploadImages.js           (real upload)

import "dotenv/config";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import cloudinary from "../utils/cloudinary.js";
import Image from "../models/imageSchema.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "../images_to_upload");
const DRY = process.argv.includes("--dry");
const EXTS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

// The Gallery page groups photos with an exact match, so these labels must
// be capitalised exactly like this.
const SPORTS = [
    "Fencing", "Volleyball", "Basketball", "Softball", "Yoga",
    "Archery", "Badminton", "Football", "Cricket", "Kabaddi",
];

const slug = (s) =>
    s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const toDescription = (file) =>
    path
        .basename(file, path.extname(file))
        .replace(/[-_]+/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .replace(/\b\w/g, (c) => c.toUpperCase());

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

if (!fs.existsSync(ROOT)) {
    console.error(`Folder not found: ${ROOT}`);
    process.exit(1);
}

// ---- collect files -------------------------------------------------------
const jobs = [];
for (const dir of fs.readdirSync(ROOT, { withFileTypes: true })) {
    if (!dir.isDirectory()) continue;

    const isBanner = dir.name.toLowerCase() === "banners";
    // banners are stored with sport = "" (that is how the home slider finds them)
    const sport = isBanner
        ? ""
        : SPORTS.find((s) => s.toLowerCase() === dir.name.toLowerCase());

    if (sport === undefined) {
        console.warn(`Skipping folder "${dir.name}" (not a sport name or "banners")`);
        continue;
    }

    const label = isBanner ? "banner" : sport;
    for (const f of fs.readdirSync(path.join(ROOT, dir.name))) {
        if (!EXTS.has(path.extname(f).toLowerCase())) continue;
        jobs.push({
            file: path.join(ROOT, dir.name, f),
            sport,
            // no Cloudinary folder on purpose: the project's deleteImage() expects a flat public_id
            publicId: `${slug(label)}-${slug(path.basename(f, path.extname(f)))}`,
            description: toDescription(f) || `${label} photo`,
        });
    }
}

console.log(`${jobs.length} image(s) found${DRY ? " (dry run)" : ""}`);

if (DRY) {
    jobs.forEach((j) =>
        console.log(`- [${j.sport || "banner"}] ${path.basename(j.file)} -> "${j.description}"`)
    );
    process.exit(0);
}
if (jobs.length === 0) process.exit(0);

for (const key of ["MONGO_URI", "CLOUD_NAME", "API_KEY", "API_SECRET"]) {
    if (!process.env[key]) {
        console.error(`Missing ${key} in backend/.env`);
        process.exit(1);
    }
}

try {
    await mongoose.connect(process.env.MONGO_URI);
} catch (err) {
    console.error("Could not connect to MongoDB:", err.message);
    process.exit(1);
}

// ---- upload --------------------------------------------------------------
let added = 0, skipped = 0, failed = 0;

for (const j of jobs) {
    try {
        // re-running the script won't create duplicates
        const exists = await Image.findOne({
            image: new RegExp(`/${escapeRegex(j.publicId)}\\.[a-z0-9]+$`, "i"),
        });
        if (exists) {
            skipped++;
            console.log(`skip (already uploaded): ${j.publicId}`);
            continue;
        }

        const res = await cloudinary.uploader.upload(j.file, {
            public_id: j.publicId,
            overwrite: true,
            resource_type: "image",
            // shrink huge phone photos (keeps you under the free-plan file size limit)
            transformation: [{ width: 1600, crop: "limit", quality: "auto" }],
        });

        await Image.create({
            image: res.secure_url,
            description: j.description,
            sport: j.sport,
        });
        added++;
        console.log(`uploaded: ${j.publicId}`);
    } catch (err) {
        failed++;
        console.error(`FAILED ${j.file}: ${err.message}`);
    }
}

console.log(`Done. added ${added}, skipped ${skipped}, failed ${failed}`);
await mongoose.disconnect();