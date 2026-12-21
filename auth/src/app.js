import express from 'express';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import passport from 'passport';
import { Strategy as GoogleStrategy } from "passport-google-oauth20"
import CONFIG from './config/config.js';
import authRouter from './routes/auth.routes.js';   

const app = express()
app.use(morgan('dev'));
app.use(passport.initialize());
app.use(cookieParser())

app.get("/_status/healthz", (req, res) => {
    res.status(200).json({ status: "ok" });
});

passport.use(new GoogleStrategy({
    clientID: CONFIG.GOOGLE_CLIENT_ID,
    clientSecret: CONFIG.GOOGLE_CLIENT_SECRET,
    callbackURL: "/api/auth/google/callback"
}, (accessToken, refreshToken, profile, done) => {
    return done(null, profile);
}));

app.use("/api/auth", authRouter)

export default app;
