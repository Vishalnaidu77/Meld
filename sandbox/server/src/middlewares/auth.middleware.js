import { verifyToken } from "../utils.js";

export async function authenticateToken(req, res, next){
    const token = req.cookies.token || req.headers['authorization']?.split(' ')[1];

    if(!token){
        return res.status(401).json({ message: "Access denied. No token provided." });
    }

    try {
        const decoded = verifyToken(token);
        if(!decoded || !decoded.id){
            return res.status(401).json({ message: "Access denied. Invalid or expired token." });
        }

        req.user = decoded;
        next()
    } catch (err) {
        console.error('Token verification error:', err);
        return res.status(401).json({ message: "Access denied. Invalid or expired token." });
    }
}