"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendSms = void 0;
const twilio_1 = __importDefault(require("twilio"));
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const fromPhone = process.env.TWILIO_PHONE_NUMBER;
let client = null;
if (accountSid && authToken && accountSid !== "mock_twilio_sid") {
    client = (0, twilio_1.default)(accountSid, authToken);
}
const sendSms = async (to, message) => {
    try {
        console.log(`[SMS] Dispatching to ${to}: ${message}`);
        if (client) {
            await client.messages.create({
                body: message,
                from: fromPhone,
                to,
            });
        }
        return true;
    }
    catch (error) {
        console.error("[SMS Error]", error);
        return false;
    }
};
exports.sendSms = sendSms;
