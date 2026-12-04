import jwt from "jsonwebtoken";
import { Admin } from "../models/adminSchema.js";

const isAuthenticated = async (req, res, next) => {
    try {
        const token = req.cookies.token;
        if (!token) {
            return res.status(401).json({
                message: "User not authenticated",
                success: false,
            });
        }
        const decode = jwt.verify(token, process.env.SECRET_KEY);
        if(!decode){
            return res.status(401).json({
                message:"Invalid token",
                success:false
            });
        }
        req.id = decode.id;
        next();
    } catch (error) {
        console.error("Auth Middleware Error:", error);
        return res.status(401).json({ message: "Invalid or expired session", success: false });
    }
};

export const isSecretary = async (req, res, next) => {
    try {
        const admin = await Admin.findById(req.id);
        if (!admin || admin.role !== "admin") {
            return res.status(403).json({
                message: "Access denied. Requires Sports Board Secretary authorization.",
                success: false
            });
        }
        req.user = admin;
        next();
    } catch (error) {
        return res.status(500).json({ message: "Server error during authorization", success: false });
    }
};

export const isHODOrSecretary = async (req, res, next) => {
    try {
        const admin = await Admin.findById(req.id);
        if (!admin || (admin.role !== "admin" && admin.role !== "admin1")) {
            return res.status(403).json({
                message: "Access denied. Requires HOD or Sports Board Secretary authorization.",
                success: false
            });
        }
        req.user = admin;
        next();
    } catch (error) {
        return res.status(500).json({ message: "Server error during authorization", success: false });
    }
};

export default isAuthenticated;