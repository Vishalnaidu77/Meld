import CONFIG from "../config/config.js";
import { sendAuthNotification } from "../config/mq.js";
import User from "../models/user.model.js";
import jwt from "jsonwebtoken";

export async function googleCallback(req, res) {
    try {
        const { id, displayName, emails, avatar } = req.user;
        let user = await User.findOne({ googleId: id });

        if(!user) {
            user = new User({
                googleId: id,
                name: displayName,
                email: emails[0].value,
                avatar: avatar
            });
            await user.save();
        }

        await sendAuthNotification({
            userId: user._id,
            action: "google_login",
            timestamp: new Date(),
            email: emails[0].value
        })
        
        const token = jwt.sign({ id: user._id }, CONFIG.JWT_SECRET, { expiresIn: '7d' });

        res.cookie('token', token, { httpOnly: true });
        res.redirect("http://localhost:5173"); // ChangeFurther

    } catch (err) {
        console.error('Error during Google authentication', err);
        res.redirect("/")
    }
}
