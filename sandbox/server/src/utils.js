import 'dotenv/config'
import jwt from 'jsonwebtoken'

export const verifyToken = (token) => {
    try {
        return jwt.verify(token, process.env.JWT_SECRET)
    } catch (err) {
        console.error('Token verification error:', err)
        throw new Error('Invalid token')
    }
}