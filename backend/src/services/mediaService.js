const fs = require("fs");
const axios = require("axios");
const FormData = require("form-data");
const mime = require("mime-types");
// const config = require('../config/whatsapp');
const { getApiSetup } = require("../config/whatsapp");

// exports.uploadMediaToMeta = async (filePath) => {
//   const form = new FormData();
//   const mimeType = mime.lookup(filePath); // auto-detect correct MIME type
//   console.log("mimeType", mimeType);

//   if (!mimeType) {
//     throw new Error("Unable to detect file MIME type.");
//   }

//   form.append("file", fs.createReadStream(filePath));
//   form.append("type", mimeType); // Use correct MIME type
//   form.append("messaging_product", "whatsapp");

//   try {
//     const config = await getApiSetup();

//     const response = await axios.post(
//       `${config.baseUrl}/${config.apiVersion}/${config.phoneNumberId}/media`,
//       form,
//       {
//         headers: {
//           ...form.getHeaders(),
//           Authorization: `Bearer ${config.token}`,
//         },
//       }
//     );
//     console.log("response.data", response.data);
//     return response.data.id;
//   } catch (error) {
//     if (error.response) {
//       console.error(
//         "❌ Meta API Error:",
//         JSON.stringify(error.response.data, null, 2)
//       );
//       throw new Error(JSON.stringify(error.response.data));
//     } else {
//       throw new Error("Failed to upload media");
//     }
//   }
// };



exports.uploadMediaToMeta = async (filePath,user) => {

  const form = new FormData();
  const mimeType = mime.lookup(filePath);

  if (!mimeType) {
    throw new Error("❌ Unable to detect file MIME type.");
  }

  form.append("file", fs.createReadStream(filePath));
  form.append("type", mimeType); 

  try {
    const config = await getApiSetup(user);

    const url = `${config.baseUrl}/${config.apiVersion}/${config.phoneNumberId}/media?messaging_product=whatsapp`;

    const response = await axios.post(url, form, {
      headers: {
        ...form.getHeaders(),
        Authorization: `Bearer ${config.token}`,
      },
    });

    console.log("✅ Media uploaded:", response.data);
    return response.data.id;
  } catch (error) {
    if (error.response) {
      console.error(
        "❌ Meta API Error:",
        JSON.stringify(error.response.data, null, 2)
      );
      throw new Error(JSON.stringify(error.response.data));
    } else {
      console.error("❌ Upload failed:", error.message);
      throw new Error("Failed to upload media");
    }
  }
};
