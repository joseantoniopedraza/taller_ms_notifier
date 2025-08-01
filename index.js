const nodemailer = require("nodemailer");
const Redis = require("ioredis");

const { EMAIL_SUBJECT, EMAIL_FROM, VENDOR_SERVICE } = require("./constants");

const redis = new Redis({
  host: process.env.REDIS_HOST,
  port: parseInt(process.env.REDIS_PORT || "6379"),
});

const transporter = nodemailer.createTransport({
  service: VENDOR_SERVICE,
  auth: {
    user: EMAIL_FROM,
    pass: process.env.API_KEY_GMAIL,
  },
});

redis.subscribe("messages", (err, count) => {
  if (err) throw err;
  console.log(`📡 Suscribe to ${count} channel(s)`);
});

redis.on("message", async (channel, message) => {
  const data = JSON.parse(message);
  if (data.status === "processed" && data?.emails?.length > 0) {
    console.log("Sending email to", data.emails[0]);

    data.emails.map(async (email) => {
      const mailOptions = {
        from: EMAIL_FROM,
        subject: EMAIL_SUBJECT,
        to: email,
        text: `Nueva licitación: ${data.payload.title} - ${data.payload.description}`,
      };

      try {
        await transporter.sendMail(mailOptions);
      } catch (error) {
        console.log(error);
      }
    });
  }
});
