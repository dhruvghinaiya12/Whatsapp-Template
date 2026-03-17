const axios = require("axios");
// const config = require("../config/whatsapp");
const { getApiSetup } = require("../config/whatsapp");
const MessageModel = require("../models/messageModel");
const ContactModel = require("../models/contactModel");

const { getIO } = require("../utils/socket");
// exports.sendTemplateMessage = async ({ to, templateName, languageCode, bodyParams }) => {
//   const url = `${config.baseUrl}/${config.apiVersion}/${config.phoneNumberId}/messages`;

//   const headers = {
//     Authorization: `Bearer ${config.token}`,
//     'Content-Type': 'application/json'
//   };

//   const data = {
//     messaging_product: 'whatsapp',
//     to,
//     type: 'template',
//     template: {
//       name: templateName,
//       language: { code: languageCode },
//       components: [
//         {
//           type: 'body',
//           parameters: bodyParams.map((text) => ({ type: 'text', text }))
//         }
//       ]
//     }
//   };

//   return axios.post(url, data, { headers });
// };

exports.sendTemplateMessage = async (
  { to, templateName, languageCode, components = {} },
  user
) => {
  console.log("user", user);
  console.log("Sending to:", to, templateName, languageCode, components);
  let admin_id;
  if (user?.type == "Admin") {
    admin_id = user?._id;
  } else if (user?.type == "Admin2") {
    admin_id = user?.main_admin_id;
  }
  const config = await getApiSetup(user);
  const url = `${config.baseUrl}/${config.apiVersion}/${config.phoneNumberId}/messages`;

  const headers = {
    Authorization: `Bearer ${config.token}`,
    "Content-Type": "application/json",
  };

  const formattedComponents = [];

  // Header
  if (components.header) {
    const { type, value, filename } = components.header;
    const headerObj = { type: "header", parameters: [] };

    if (type === "text") {
      headerObj.parameters.push({ type: "text", text: value });
    } else if (type === "image") {
      headerObj.parameters.push({ type: "image", image: { id: value } });
    } else if (type === "video") {
      headerObj.parameters.push({ type: "video", video: { id: value } });
    } else if (type === "document") {
      headerObj.parameters.push({
        type: "document",
        document: { id: value, filename },
      });
    }

    formattedComponents.push(headerObj);
  }

  // Body
  let plainTextBody = "";
  if (
    components.body &&
    Array.isArray(components.body) &&
    components.body.length > 0
  ) {
    plainTextBody = components.body.join(" ");
    formattedComponents.push({
      type: "body",
      parameters: components.body.map((text) => ({ type: "text", text })),
    });
  }

  const data = {
    messaging_product: "whatsapp",
    to,
    type: "template",
    template: {
      name: templateName,
      language: { code: languageCode },
      components: formattedComponents,
    },
  };

  console.log("📤 Payload to WhatsApp:", JSON.stringify(data, null, 2));

  try {
    const result = await axios.post(url, data, { headers });
    // console.log("result", result);

    if (result.status === 200) {
      const messageId = result.data?.messages?.[0]?.id;
      // Update lastMessageTime for the contact
      await ContactModel.findOneAndUpdate(
        { phoneNumber: to, admin_id: admin_id },
        { lastMessageTime: new Date() },
        { new: true }
      );
      // ✅ Save message to Message collection
      await MessageModel.create({
        from: user.registeredNumber,
        to,
        messageId,
        text: plainTextBody || `${templateName} sent`,
        type: "template", // ✅ Use correct type
        direction: "outbound",
        timestamp: new Date(),
        wabaId: user.wabaId,
        phoneNumberId: user.phoneNumberId,
        admin_id: user.type === "Admin" ? user._id : user.main_admin_id,
        status: "sent",
      });

      // ✅ Emit via socket
      // const io = getIO();
      // io.to(
      //   (user.type === "Admin" ? user._id : user.main_admin_id).toString()
      // ).emit("new-message", {
      //   from: user.registeredNumber,
      //   to,
      //   text: plainTextBody || `${templateName} sent`,
      //   type: "template",
      //   direction: "outbound",
      //   timestamp: new Date(),
      // });
    }

    return result;
  } catch (error) {
    console.error(
      "❌ Error sending template message:",
      error?.response?.data || error.message
    );
    throw error;
  }
};
