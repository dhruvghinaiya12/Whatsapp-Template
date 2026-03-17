// controllers/messageController.js
const axios = require("axios");
const Message = require("../models/messageModel");
const CampaignLogModel = require("../models/CampaignLogModel");
const AuthModel = require("../models/auth/authModel");
const { getIO } = require("../utils/socket");         
const { getApiSetup } = require("../config/whatsapp");
const contactModel = require("../models/contactModel");
exports.sendMessage = async (req, res) => {
  const { to, text } = req.body;
  const user = req.user;
  const config = await getApiSetup(user);
  // const admin = await AuthModel.findById(user._id);
  let admin_id;
  if (user.type === "Admin") {
    admin_id = user._id;
  }else if(user.type === "Admin2"){
    admin_id = user.main_admin_id;
  }
  const url = `${config.baseUrl}/${config.apiVersion}/${config.phoneNumberId}/messages`;
  const payload = {
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to,
    type: "text",
    text: {
      body: text,
    },
  };

  try {
    const response = await axios.post(url, payload, {
      headers: {
        Authorization: `Bearer ${config.token}`,
        "Content-Type": "application/json",
      },
    });

    const messageId = response.data.messages?.[0]?.id;

    const saved = await Message.create({
      from: config.registeredNumber,
      to,
      text,
      type: "text",
      messageId,
      timestamp: new Date(),
      direction: "outbound",
      wabaId: config.wabaId,
      phoneNumberId: config.phoneNumberId,
      admin_id: admin_id,
    });
    // Update lastMessageTime for the contact
    await contactModel.findOneAndUpdate(
      { phoneNumber: to, admin_id: admin_id },
      { lastMessageTime: new Date() },
      { new: true }
    );
    const io = getIO();
    // Optional: emit to Socket.IO
    io.to(admin_id.toString()).emit("new-message", saved);

    res.status(200).json({ success: true, message: "Message sent", data: saved });
  } catch (err) {
    console.error("Failed to send message:", err.response?.data || err.message);
    res.status(500).json({ success: false, message: "Send failed" });
  }
};

// exports.getChatMessages = async (req, res) => {
//   try {
//     const { phoneNumber } = req.query;
//     const user = req.user;

//     if (!phoneNumber) {
//       return res.status(400).json({ message: "Phone number is required" });
//     }

//     const admin_id = user.type === "Admin" ? user._id : user.main_admin_id;

//     // 1. Fetch normal chat messages
//     const normalMessages = await Message.find({
//       admin_id,
//       $or: [{ to: phoneNumber }, { from: phoneNumber }],
//     }).lean();

//     // 2. Fetch template/campaign messages
//     const campaignLogs = await CampaignLogModel.find({
//       admin_id,
//       contact: phoneNumber,
//     }).lean();

//     // 3. Normalize and merge
//     const combinedMessages = [
//       ...normalMessages.map((msg) => ({
//         _id: msg._id,
//         from: msg.from,
//         to: msg.to,
//         text: msg.text || "",
//         type: msg.type,
//         direction: msg.direction,
//         timestamp: msg.timestamp,
//         status: (msg.status).toLowerCase(),
//         source: "message",
//       })),
//       ...campaignLogs.map((log) => ({
//         _id: log._id,
//         from: "you",
//         to: log.contact,
//         text: "Template sent via campaign",
//         type: "template",
//         direction: "outbound",
//         timestamp: log.date || log.whatsappStatusDate || new Date(),
//         status: (log.whatsappStatus || log.status).toLowerCase(),
//         source: "campaign",
//       })),
//     ];

//     // 4. Sort by time
//     combinedMessages.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

//     return res.json({ messages: combinedMessages });
//   } catch (err) {
//     console.error("Error fetching chat messages:", err);
//     res.status(500).json({ message: "Internal server error" });
//   }
// };


// exports.getChatMessages = async (req, res) => {
//   try {
//     const { phoneNumber } = req.query;
//     const user = req.user;

//     if (!phoneNumber) {
//       return res.status(400).json({ message: "Phone number is required" });
//     }

//     const admin_id = user.type === "Admin" ? user._id : user.main_admin_id;

//     // 1. Fetch normal chat messages
//     const normalMessages = await Message.find({
//       admin_id,
//       $or: [{ to: phoneNumber }, { from: phoneNumber }],
//     }).lean();

//     // 2. Fetch template/campaign messages
//     const campaignLogs = await CampaignLogModel.find({
//       admin_id,
//       contact: phoneNumber,
//     }).lean();

//     // 3. Normalize and merge
//     const combinedMessages = [
//       ...normalMessages.map((msg) => ({
//         _id: msg._id,
//         from: msg.from,
//         to: msg.to,
//         text: msg.text || "",
//         type: msg.type,
//         direction: msg.direction,
//         timestamp: msg.timestamp,
//         status: (msg.status).toLowerCase(),
//         source: "message",
//       })),
//       ...campaignLogs.map((log) => ({
//         _id: log._id,
//         from: "you",
//         to: log.contact,
//         text: "Template sent via campaign",
//         type: "template",
//         direction: "outbound",
//         timestamp: log.date || log.whatsappStatusDate || new Date(),
//         status: (log.whatsappStatus || log.status).toLowerCase(),
//         source: "campaign",
//       })),
//     ];

//     // 4. Sort by time
//     combinedMessages.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

//     return res.json({ messages: combinedMessages });
//   } catch (err) {
//     console.error("Error fetching chat messages:", err);
//     res.status(500).json({ message: "Internal server error" });
//   }
// };

exports.getChatMessages = async (req, res) => {
  try {
    const { phoneNumber } = req.query;
    const user = req.user;

    if (!phoneNumber) {
      return res.status(400).json({ message: "Phone number is required" });
    }
    
    const admin_id = user.type === "Admin" ? user._id : user.main_admin_id;
    
    const contact = await contactModel.findOneAndUpdate({
      phoneNumber,
      admin_id,
    },{
      newMessage: false,
    });

    // Fetch only from Message collection
    const msgs = await Message.find({
      admin_id,
      $or: [{ to: phoneNumber }, { from: phoneNumber }],
    })
      .lean();

    // Normalize messages for frontend
    const normalized = msgs.map((msg) => ({
      _id: msg._id,
      from: msg.from,
      to: msg.to,
      text: msg.type === "template" ? "Template sent via campaign" : msg.text,
      type: msg.type,
      direction: msg.direction,
      timestamp: msg.timestamp,
      // make status lowercase and guard against undefined/null
      status: (msg.status || "").toString().toLowerCase() || null,
      // preserve any other useful fields if needed
      messageId: msg.messageId || null,
    }));

    // Sort by timestamp (oldest -> newest). For newest-first use (b - a).
    normalized.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

    return res.json({ messages: normalized });
  } catch (err) {
    console.error("Error fetching chat messages:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};
