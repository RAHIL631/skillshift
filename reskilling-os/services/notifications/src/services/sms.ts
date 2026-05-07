import twilio from "twilio";

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const fromPhone = process.env.TWILIO_PHONE_NUMBER;

let client: twilio.Twilio | null = null;
if (accountSid && authToken && accountSid !== "mock_twilio_sid") {
  client = twilio(accountSid, authToken);
}

export const sendSms = async (to: string, message: string) => {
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
  } catch (error) {
    console.error("[SMS Error]", error);
    return false;
  }
};
