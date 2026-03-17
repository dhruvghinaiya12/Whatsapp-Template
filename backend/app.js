const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const db = require("./src/db/config/db");
const serveStatic = require("serve-static");
const path = require("path");
const nodemailer = require("nodemailer");
const cron = require("node-cron");
const axios = require("axios");
const http = require("http");
const { Server } = require("socket.io");
const { initSocket, getIO } = require("./src/utils/socket");

const Contact = require("./src/models/contactModel");
const CampaignLogModel = require("./src/models/CampaignLogModel");
const AuthModel = require("./src/models/auth/authModel");
const MessageModel = require("./src/models/messageModel");
const Campaign = require("./src/models/campaignModel");
const campaignService = require("./src/services/campaignServices");

const { getApiSetup } = require("./src/config/whatsapp");

const config = getApiSetup();

dotenv.config();

const app = express();

app.use(
  cors({
    origin: "*", // Allow all origins for now
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"], // Allow specific HTTP methods
    allowedHeaders: ["Content-Type", "Authorization"], // Allow specific headers
  })
);
const server = http.createServer(app); // Create HTTP server for Socket.IO

// Initialize Socket.IO
initSocket(server); // ✅ This will call your code in socket.js

const PORT = process.env.PORT || 3000;

app.use("/exports", serveStatic(path.join(__dirname, "public", "exports")));

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));
app.get("/exports/patients.xlsx", (req, res) => {
  console.log("Download requested for patients.xlsx");
  const filePath = path.join(
    __dirname,
    "src",
    "public",
    "exports",
    "patients.xlsx"
  );
  console.log("check file path", filePath);

  res.download(filePath, "patients.xlsx", (err) => {
    if (err) {
      console.error("Error sending file:", err);
      res.status(500).send("Error sending file");
    }
  });
});

// Run every minute to check scheduled campaigns
cron.schedule("* * * * *", async () => {
  console.log("⏰ Checking for scheduled campaigns...");
  const now = new Date();

  const campaigns = await Campaign.find({
    status: "scheduled",
    scheduledAt: { $lte: now }
  });

  for (let campaign of campaigns) {
    try {
      console.log(`🚀 Starting campaign ${campaign._id}...`);
      // Mark in progress
      campaign.status = "in_progress";
      await campaign.save();

      // Send campaign messages
      const user = await AuthModel.findById(campaign.admin_id);
      await campaignService.sendBulkMessages({...campaign.toObject(),campaignId: campaign._id }, { type: user?.type, _id: user._id, logo: user.logo });

      console.log(`✅ Campaign ${campaign._id} completed.`);
    } catch (error) {
      console.error(`❌ Error processing campaign ${campaign._id}:`, error.message);
      await Campaign.findByIdAndUpdate(campaign._id, { status: "failed" });
    }
  }
});


app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === "smartxcrmtoken") {
    console.log("✅ Webhook verified");
    return res.status(200).send(challenge);
  }

  console.warn("❌ Webhook verification failed");
  return res.sendStatus(403);
});

app.post("/webhook", async (req, res) => {
  try {
    const body = req.body;
    console.log("🔥 Webhook POST received:", JSON.stringify(body, null, 2));

    if (body.object && body.entry) {
      for (const entry of body.entry) {
        const changes = entry.changes || [];
        for (const change of changes) {
          const value = change.value;

          // ✅ Message status updates
          if (value?.statuses) {
            for (const statusEntry of value.statuses) {
              const messageId = statusEntry.id;
              const status = statusEntry.status;
              const recipient = statusEntry.recipient_id;
              const timestamp = new Date(Number(statusEntry.timestamp) * 1000);

              console.log(
                `📬 Status: ${status} for ${recipient} (msg ID: ${messageId})`
              );

              const updateData = {
                status: status !== "failed" ? "sent" : "failed",
                whatsappStatus: status,
                whatsappStatusDate: timestamp,
              };

              if (status === "delivered") updateData.deliveredTime = timestamp;

              const campaignUpdated = await CampaignLogModel.findOneAndUpdate(
                { messageId },
                updateData,
                { new: true }
              );

              if (campaignUpdated) {
                console.log("✅ CampaignLog updated:", campaignUpdated);
                await MessageModel.findOneAndUpdate(
                  { messageId },
                  {
                    status,
                  },
                  { new: true }
                );
              } else {
                const messageUpdated = await MessageModel.findOneAndUpdate(
                  { messageId },
                  {
                    status,
                  },
                  { new: true }
                );

                if (messageUpdated) {
                  console.log("✅ MessageModel updated:", messageUpdated);
                  // Emit status update to the sender/admin room (use whichever field identifies owner)
                  try {
                    const io = getIO();

                    // Decide which room to emit to:
                    // - If message has admin_id, emit to that admin room
                    // - else if it has 'from' or 'to' fields that map to users, use those
                  
                    const adminRoom = messageUpdated.admin_id?.toString();
                    if (adminRoom) {
                      io.to(adminRoom).emit("message:status_update", {
                        // messageId: messageUpdated._id, // your DB id
                        messageId: messageUpdated.messageId, // external id
                        status,
                        timestamp,
                      });
                    }
                  } catch (emitErr) {
                    console.error("Emit error:", emitErr.message);
                  }
                } else {
                  console.warn(
                    "⚠️ No message found in CampaignLog or MessageModel for:",
                    messageId
                  );
                }
              }
            }
          }

          // ✅ Incoming messages
          if (value?.messages) {
            let type;
            let text;

            const message = value.messages[0];
            if (message.type === "button") {
              text = message.button.text;
            } else {
              text = message.text?.body;
            }
            const from = message.from;
            type = message.type;
            const wabaId = entry.id; // ← WABA ID comes from `entry.id`
            const adminData = await AuthModel.findOne({ wabaId });
            console.log(`📥 Message from ${from}: ${text}`);
            console.log(`🔗 WABA_ID: ${wabaId}`);
            await Contact.findOneAndUpdate(
              { phoneNumber: from, admin_id: adminData._id },
              {
                lastMessageTime: new Date(),
                lastIncomingMessageTime: new Date(),
                newMessage: true,
              },
              { new: true }
            );
            await MessageModel.create({
              from,
              to: adminData.registeredNumber,
              messageId: message.id,
              text,
              type,
              timestamp: new Date(Number(message.timestamp) * 1000),
              direction: "inbound",
              wabaId,
              phoneNumberId: value.metadata?.phone_number_id,
              admin_id: adminData._id,
            });


            // 🔴 Real-time emit to frontend
            const io = getIO();
            io.to(adminData._id.toString()).emit("new-message", {
              from,
              to: adminData.registeredNumber,
              messageId: message.id,
              text,
              type,
              timestamp: new Date(Number(message.timestamp) * 1000),
              direction: "inbound",
            });
            

            if (text?.trim().toLowerCase() === "stop") {
              // Match contact based on number and optionally use wabaId
              const contact = await Contact.findOneAndUpdate(
                { phoneNumber: from },
                {
                  isSubscribed: false,
                  admin_id: adminData._id,
                },
                { new: true }
              );

              if (contact) {
                console.log(`📴 ${from} unsubscribed`);
              } else {
                console.warn(`⚠️ No contact found for phone: ${from}`);
              }
            }
          }
        }
      }
    }

    res.sendStatus(200);
  } catch (error) {
    console.error("❌ Webhook error:", error.message);
    res.sendStatus(500);
  }
});

const authRoutes = require("./src/routes/auth/authRoute");
const contactRoutes = require("./src/routes/contactRoutes");
const groupRoutes = require("./src/routes/groupRoutes");
const templateRoutes = require("./src/routes/templateRoutes");
const campaignRoutes = require("./src/routes/campaignRoutes");
const apiSetupRoutes = require("./src/routes/apiSetupRoutes");
const mediaRoutes = require("./src/routes/mediaRoutes");
const subscriptionRoutes = require("./src/routes/Subscription/subscription.routes");
const MasterRoutes = require("./src/routes/master/master.routes");
const superAdminRoutes = require("./src/routes/SuperAdmin/superAdmin.routes");
const subAdminRoutes = require("./src/routes/Subscription/subadmin.routes");
const chatRoutes = require("./src/routes/chatRoutes");

app.use("/contacts", contactRoutes);
app.use("/groups", groupRoutes);
app.use("/templates", templateRoutes);
app.use("/campaigns", campaignRoutes);
app.use("/auth", authRoutes);
app.use("/api-setup", apiSetupRoutes);
app.use("/media", mediaRoutes);
app.use("/subscription", subscriptionRoutes);
app.use("/master", MasterRoutes);
app.use("/superAdmin", superAdminRoutes);
app.use("/subAdmin", subAdminRoutes);
app.use("/chat", chatRoutes);

app.get("/", (req, res) => {
  res.send("Welcome to the API");
});

// app.listen(PORT, () => {
//   console.log(`Server is running on port ${PORT}`);
// });
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
