import User from "../models/User.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

export const adminLogin = async (req, res) => {
    const { email, password } = req.body;

    const admin = await User.findOne({ email });

    if (!admin || !admin.isAdmin)
        return res.status(403).json({ error: "Not an admin" });

    const match = await bcrypt.compare(password, admin.password);
    if (!match) return res.status(400).json({ error: "Invalid password" });

    const token = jwt.sign(
        { id: admin._id, isAdmin: true },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );

    res.json({ token });
};
