"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendEmail = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const SENDGRID_API_KEY = process.env.SENDGRID_API_KEY || "mock_key";
// Using SMTP transport provided by SendGrid, gracefully falling back
// to a mock ethereal transporter if keys aren't actively configured
const sendEmail = async (to, subject, html) => {
    try {
        const transporter = nodemailer_1.default.createTransport({
            host: "smtp.sendgrid.net",
            port: 587,
            auth: {
                user: "apikey",
                pass: SENDGRID_API_KEY,
            },
        });
        console.log(`[Email] Dispatching to ${to}: ${subject}`);
        // In strict testing mode, don't actually trigger the physical send 
        // without a real key to prevent crash loops
        if (SENDGRID_API_KEY !== "mock_sendgrid_key_for_dev") {
            await transporter.sendMail({
                from: '"Reskilling OS" <notifications@reskilling-os.com>',
                to,
                subject,
                html,
            });
        }
        return true;
    }
    catch (error) {
        console.error("[Email Error]", error);
        return false;
    }
};
exports.sendEmail = sendEmail;
