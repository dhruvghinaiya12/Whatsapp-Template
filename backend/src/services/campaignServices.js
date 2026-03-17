const mongoose = require("mongoose");
// const { sendTemplateMessage } = require('../utils/whatsappApi');
const CampaignLogModel = require("../models/CampaignLogModel");
const campaignModel = require("../models/campaignModel");
const Campaign = require("../models/campaignModel");
const { sendTemplateMessage } = require("../utils/whatsappApi");
const { getTemplates } = require("../services/templateServices");
// const config = require('../config/whatsapp')
const { getApiSetup } = require("../config/whatsapp");
const axios = require("axios");
const MessageModel = require("../models/messageModel");
const { getIO } = require("../utils/socket");
const ContactModel = require("../models/contactModel");

// exports.sendBulkMessages = async (
//   {
//     name,
//     fromNumberId,
//     templateId, 
//     contactGroup,
//     templateName,
//     language,
//     parameters, // array of objects with header, body, footer, buttons
//     campaignId,
//   },
//   user
// ) => {
//   const template = await getTemplates(user);
//   const templateDetails = template?.data?.data?.find(
//     (template) => template.id === templateId
//   );
//   const message = templateDetails.components;
//   let admin_id;
//   let campaign_created_by;
//   if (user?.type == "Admin") {
//     admin_id = user?._id;
//     campaign_created_by = user?._id;
//   } else if (user?.type == "Admin2") {
//     admin_id = user?.main_admin_id;
//     campaign_created_by = user?._id;
//   }
//   // Step 1: Create Campaign in DB
//   const campaign = await Campaign.create({
//     name,
//     fromNumberId,
//     templateId,
//     contactGroup,
//     templateName,
//     parameters,
//     message,
//     status: "in_progress",
//     admin_id,
//     campaign_created_by,
//   });
 
//   const logs = [];

//   // Step 2: Loop through each contact and send message
//   for (let i = 0; i < contactGroup.length; i++) {
//     const contact = contactGroup[i];
//     const paramSet = parameters[i] || {};

//     try {
//       const result = await sendTemplateMessage(
//         {
//           to: contact,
//           templateName,
//           languageCode: language,
//           components: {
//             header: paramSet.header || null, // { type: 'text' | 'image' | 'video' | 'document', value: '...' }
//             body: paramSet.body || null, // ['value1', 'value2']
//           },
//         },
//         user
//       );

//       const status = result.status === 200 ? "SENT" : "FAILED";
//       const messageId = result.data?.messages?.[0]?.id;

//       await CampaignLogModel.create({
//         campaignId: campaign._id,
//         contact,
//         status,
//         messageId,
//         date: new Date(),
//         admin_id,
//       });
//       // ✅ Also save to Message model
//       // await MessageModel.create({
//       //   from: user.registeredNumber,
//       //   to: contact,
//       //   messageId,
//       //   text: paramSet.body?.join(" ") || `${templateName} sent`,
//       //   type: "template",
//       //   timestamp: new Date(),
//       //   direction: "outbound",
//       //   wabaId: user.wabaId,
//       //   phoneNumberId: user.phoneNumberId,
//       //   admin_id: admin_id,
//       //   status: "sent",
//       // });

//       // ✅ Emit via socket
//       // const io = getIO();
//       // io.to(
//       //   (user.type === "Admin" ? user._id : user.main_admin_id).toString()
//       // ).emit("new-message", {
//       //   from: user.registeredNumber,
//       //   to: contact,
//       //   text: paramSet.body?.join(" ") || `${templateName} sent`,
//       //   type: "template",
//       //   direction: "outbound",
//       //   timestamp: new Date(),
//       // });
//       logs.push({ contact, status, messageId });

//       console.log("📨 Sent to contact:", contact);
//       console.log("🆔 messageId received:", messageId);
//       console.log("💾 Saving log:", {
//         campaignId: campaign._id,
//         contact,
//         status,
//         messageId,
//       });
//     } catch (err) {
//       logs.push({
//         contact,
//         status: "FAILED",
//         messageId: null,
//         error: err.message,
//       });
//     }
//   }

//   // Step 3: Update campaign status
//   const allSent = logs.every((log) => log.status === "SENT");
//   await Campaign.findByIdAndUpdate(campaign._id, {
//     status: allSent ? "completed" : "failed",
//   });

//   return { campaignId: campaign._id, logs };
// };

exports.sendBulkMessages = async (
  {
    name,
    fromNumberId,
    templateId, 
    contactGroup,
    templateName,
    language, 
    parameters, // array of objects with header, body, footer, buttons
    campaignId,
  },
  user
) => {
  // Step 0: Resolve template
  const template = await getTemplates(user);
  const templateDetails = template?.data?.data?.find(
    (t) => t.id === templateId
  );
  const message = templateDetails?.components || [];

  // Step 1: Resolve admin IDs
  let admin_id, campaign_created_by;
  if (user?.type === "Admin") {
    admin_id = user._id;
    campaign_created_by = user._id;
  } else if (user?.type === "Admin2") {
    admin_id = user.main_admin_id;
    campaign_created_by = user._id;
  }

  // Step 2: Create or update Campaign in DB
  let campaign;
  if (campaignId) {
    // Update scheduled campaign → in_progress
    campaign = await Campaign.findByIdAndUpdate(
      campaignId,
      {
        name,
        fromNumberId,
        templateId,
        contactGroup,
        templateName,
        parameters,
        message,
        status: "in_progress",
      },
      { new: true }
    );
  } else {
    // Create fresh campaign
    campaign = await Campaign.create({
      name,
      fromNumberId,
      templateId,
      contactGroup,
      templateName,
      parameters,
      message,
      status: "in_progress",
      admin_id,
      campaign_created_by,
    });
  }

  const logs = [];

  // Step 3: Loop through each contact and send message
  for (let i = 0; i < contactGroup.length; i++) {
    const contact = contactGroup[i];
    const paramSet = parameters[i] || {};

    try {
      const result = await sendTemplateMessage(
        {
          to: contact,
          templateName,
          languageCode: language,
          components: {
            header: paramSet.header || null,
            body: paramSet.body || null,
          },
        },
        user
      );

      const status = result.status === 200 ? "SENT" : "FAILED";
      const messageId = result.data?.messages?.[0]?.id || null;

      await CampaignLogModel.create({
        campaignId: campaign._id,
        contact,
        status,
        messageId,
        date: new Date(),
        admin_id,
      });

      logs.push({ contact, status, messageId });

      console.log("📨 Sent to:", contact, "Status:", status, "MsgId:", messageId);
    } catch (err) {
      logs.push({
        contact,
        status: "FAILED",
        messageId: null,
        error: err.message,
      });

      console.error("❌ Error sending to", contact, ":", err.message);
    }
  }

  // Step 4: Update campaign status
  const allSent = logs.every((log) => log.status === "SENT");
  await Campaign.findByIdAndUpdate(campaign._id, {
    status: allSent ? "completed" : "failed",
  });

  return { campaignId: campaign._id, logs };
};

// exports.getCampaignReport = async (user) => {
//   let admin_id;
//   if(user?.type == "Admin"){
//     admin_id = user?._id;
//   }else if (user?.type == "Admin2"){
//     admin_id = user?.main_admin_id;
//   }
//   const query = {
//     admin_id: admin_id,
//   }
//   return await CampaignLogModel.aggregate([
//     {
//       $group: {
//         _id: {
//           campaignName: "$campaignName",
//           date: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
//         },
//         total: { $sum: 1 },
//         sent: {
//           $sum: {
//             $cond: [{ $eq: ["$status", "SENT"] }, 1, 0],
//           },
//         },
//         failed: {
//           $sum: {
//             $cond: [{ $eq: ["$status", "FAILED"] }, 1, 0],
//           },
//         },
//       },
//     },
//     {
//       $project: {
//         _id: 0,
//         campaignName: "$_id.campaignName",
//         date: "$_id.date",
//         total: 1,
//         sent: 1,
//         failed: 1,
//       },
//     },
//   ]);
// };

// updated code for campaign report with pagination ,and Filtering by status (SENT, FAILED, startDate, endDate)and searching
exports.getCampaignReport = async (user) => {
  let admin_id;
  if (user?.type === "Admin") {
    admin_id = user?._id;
  } else if (user?.type === "Admin2") {
    admin_id = user?.main_admin_id;
  }

  return await CampaignLogModel.aggregate([
    {
      $match: {
        admin_id: new mongoose.Types.ObjectId(admin_id),
      },
    },
    {
      $lookup: {
        from: "campaigns", // collection name in MongoDB (lowercase + plural by convention)
        localField: "campaignId",
        foreignField: "_id",
        as: "campaignInfo",
      },
    },
    {
      $unwind: "$campaignInfo",
    },
    {
      $group: {
        _id: {
          campaignName: "$campaignInfo.name",
          date: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
        },
        total: { $sum: 1 },
        sent: {
          $sum: {
            $cond: [{ $eq: ["$status", "SENT"] }, 1, 0],
          },
        },
        failed: {
          $sum: {
            $cond: [{ $eq: ["$status", "FAILED"] }, 1, 0],
          },
        },
      },
    },
    {
      $project: {
        _id: 0,
        campaignName: "$_id.campaignName",
        date: "$_id.date",
        total: 1,
        sent: 1,
        failed: 1,
      },
    },
    {
      $sort: { date: -1 },
    },
  ]);
};

// exports.getCampaignReports = async ({
//   campaignId,
//   search,
//   status,
//   startDate,
//   endDate,
//   page = 1,
//   limit = 10,
//   user,
// }) => {
//   let admin_id;
//   if(user?.type == "Admin"){
//     admin_id = user?._id;
//   }else if (user?.type == "Admin2"){
//     admin_id = user?.main_admin_id;
//   }
//   const objectId = new mongoose.Types.ObjectId(campaignId);
//   const skip = (page - 1) * limit;

//   const match = { campaignId: objectId, admin_id: admin_id };

//   if (status) {
//     match.status = status;
//   }

//   if (startDate || endDate) {
//     match.date = {};
//     if (startDate) match.date.$gte = new Date(startDate);
//     if (endDate) match.date.$lte = new Date(endDate);
//   }

//   if (search) {
//     const searchRegex = new RegExp(search, "i");
//     match.$or = [
//       { contact: searchRegex },
//       { messageId: searchRegex },
//       { status: searchRegex },
//       {
//         date: {
//           $regex: searchRegex,
//         },
//       },
//     ];
//   }

//   const pipeline = [
//     { $match: match },

//     {
//       $lookup: {
//         from: "campaigns",
//         localField: "campaignId",
//         foreignField: "_id",
//         as: "campaign",
//       },
//     },
//     { $unwind: "$campaign" },

//     {
//       $lookup: {
//         from: "contacts",
//         localField: "contact",
//         foreignField: "phoneNumber",
//         as: "contactData",
//       },
//     },
//     {
//       $unwind: {
//         path: "$contactData",
//         preserveNullAndEmptyArrays: true,
//       },
//     },

//     {
//       $facet: {
//         groupedData: [
//           {
//             $group: {
//               _id: {
//                 campaignId: "$campaignId",
//                 campaignName: "$campaign.name",
//                 message: "$campaign.message",
//                 date: {
//                   $dateToString: { format: "%Y-%m-%d", date: "$date" },
//                 },
//               },
//               logs: {
//                 $push: {
//                   contact: "$contact",
//                   status: "$status",
//                   messageId: "$messageId",
//                   date: "$date",
//                   whatsappStatus: "$whatsappStatus",
//                   whatsappStatusDate: "$whatsappStatusDate",
//                   fullName: {
//                     $cond: {
//                       if: {
//                         $and: [
//                           { $ifNull: ["$contactData.fname", false] },
//                           { $ifNull: ["$contactData.lname", false] },
//                         ],
//                       },
//                       then: {
//                         $concat: [
//                           "$contactData.fname",
//                           " ",
//                           "$contactData.lname",
//                         ],
//                       },
//                       else: "$contact",
//                     },
//                   },
//                 },
//               },
//             },
//           },
//           {
//             $project: {
//               _id: 0,
//               campaignId: "$_id.campaignId",
//               campaignName: "$_id.campaignName",
//               message: "$_id.message",
//               date: "$_id.date",
//               logs: { $slice: ["$logs", skip, limit] },
//             },
//           },
//           { $sort: { date: 1 } },
//         ],

//         overallCounts: [
//           {
//             $group: {
//               _id: null,
//               total: { $sum: 1 },
//               sent: {
//                 $sum: {
//                   $cond: [{ $eq: ["$status", "SENT"] }, 1, 0],
//                 },
//               },
//               failed: {
//                 $sum: {
//                   $cond: [{ $eq: ["$status", "FAILED"] }, 1, 0],
//                 },
//               },
//               delivered: {
//                 $sum: {
//                   $cond: [{ $eq: ["$whatsappStatus", "delivered"] }, 1, 0],
//                 },
//               },
//               read: {
//                 $sum: {
//                   $cond: [{ $eq: ["$whatsappStatus", "read"] }, 1, 0],
//                 },
//               },
//             },
//           },
//           {
//             $project: {
//               _id: 0,
//               total: 1,
//               sent: 1,
//               failed: 1,
//               delivered: 1,
//               read: 1,
//             },
//           },
//         ],
//       },
//     },
//   ];

//   const result = await CampaignLogModel.aggregate(pipeline);
//   const { groupedData, overallCounts } = result[0];

//   return {
//     data: groupedData,
//     counts: overallCounts[0] || {
//       total: 0,
//       sent: 0,
//       failed: 0,
//       delivered: 0,
//       read: 0,
//     },
//   };
// };

// exports.getCampaignReports = async ({
//   campaignId,
//   search,
//   status,
//   startDate,
//   endDate,
//   page = 1,
//   limit = 10,
//   user,
// }) => {
//   let admin_id;
//   if (user?.type == "Admin") {
//     admin_id = user?._id;
//   } else if (user?.type == "Admin2") {
//     admin_id = user?.main_admin_id;
//   }
//   const objectId = new mongoose.Types.ObjectId(campaignId);
//   const skip = (page - 1) * limit;

//   const match = { campaignId: objectId, admin_id: admin_id };

//   if (status) {
//     match.status = status;
//   }

//   if (startDate || endDate) {
//     match.date = {};
//     if (startDate) match.date.$gte = new Date(startDate);
//     if (endDate) match.date.$lte = new Date(endDate);
//   }

//   if (search) {
//     const searchRegex = new RegExp(search, "i");
//     match.$or = [
//       { contact: searchRegex },
//       { messageId: searchRegex },
//       { status: searchRegex },
//       {
//         date: {
//           $regex: searchRegex,
//         },
//       },
//     ];
//   }

//   // const pipeline = [
//   //   { $match: match },

//   //   // JOIN campaign
//   //   {
//   //     $lookup: {
//   //       from: "campaigns",
//   //       localField: "campaignId",
//   //       foreignField: "_id",
//   //       as: "campaign",
//   //     },
//   //   },
//   //   { $unwind: "$campaign" },

//   //   // JOIN contact
//   //   {
//   //     $lookup: {
//   //       from: "contacts",
//   //       localField: "contact",
//   //       foreignField: "phoneNumber",
//   //       as: "contactData",
//   //     },
//   //   },
//   //   {
//   //     $unwind: {
//   //       path: "$contactData",
//   //       preserveNullAndEmptyArrays: true,
//   //     },
//   //   },

//   //   // ✅ Deduplicate after joins
//   //   {
//   //     $group: {
//   //       _id: {
//   //         contact: "$contact",
//   //         messageId: "$messageId",
//   //       },
//   //       doc: { $first: "$$ROOT" },
//   //     },
//   //   },
//   //   {
//   //     $replaceRoot: {
//   //       newRoot: "$doc",
//   //     },
//   //   },

//   //   {
//   //     $facet: {
//   //       groupedData: [
//   //         {
//   //           $group: {
//   //             _id: {
//   //               campaignId: "$campaignId",
//   //               campaignName: "$campaign.name",
//   //               message: "$campaign.message",
//   //               date: {
//   //                 $dateToString: { format: "%Y-%m-%d", date: "$date" },
//   //               },
//   //             },
//   //             logs: {
//   //               $push: {
//   //                 contact: "$contact",
//   //                 status: "$status",
//   //                 messageId: "$messageId",
//   //                 date: "$date",
//   //                 whatsappStatus: "$whatsappStatus",
//   //                 whatsappStatusDate: "$whatsappStatusDate",
//   //                 fullName: {
//   //                   $cond: {
//   //                     if: {
//   //                       $and: [
//   //                         { $ifNull: ["$contactData.fname", false] },
//   //                         { $ifNull: ["$contactData.lname", false] },
//   //                       ],
//   //                     },
//   //                     then: {
//   //                       $concat: [
//   //                         "$contactData.fname",
//   //                         " ",
//   //                         "$contactData.lname",
//   //                       ],
//   //                     },
//   //                     else: "$contact",
//   //                   },
//   //                 },
//   //               },
//   //             },
//   //           },
//   //         },
//   //         {
//   //           $project: {
//   //             _id: 0,
//   //             campaignId: "$_id.campaignId",
//   //             campaignName: "$_id.campaignName",
//   //             message: "$_id.message",
//   //             date: "$_id.date",
//   //             logs: { $slice: ["$logs", skip, limit] },
//   //           },
//   //         },
//   //         { $sort: { date: 1 } },
//   //       ],

//   //       overallCounts: [
//   //         {
//   //           $group: {
//   //             _id: null,
//   //             total: { $sum: 1 },
//   //             sent: {
//   //               $sum: {
//   //                 $cond: [{ $eq: ["$status", "SENT"] }, 1, 0],
//   //               },
//   //             },
//   //             failed: {
//   //               $sum: {
//   //                 $cond: [{ $eq: ["$status", "FAILED"] }, 1, 0],
//   //               },
//   //             },
//   //             delivered: {
//   //               $sum: {
//   //                 $cond: [{ $eq: ["$whatsappStatus", "delivered"] }, 1, 0],
//   //               },
//   //             },
//   //             read: {
//   //               $sum: {
//   //                 $cond: [{ $eq: ["$whatsappStatus", "read"] }, 1, 0],
//   //               },
//   //             },
//   //           },
//   //         },
//   //         {
//   //           $project: {
//   //             _id: 0,
//   //             total: 1,
//   //             sent: 1,
//   //             failed: 1,
//   //             delivered: 1,
//   //             read: 1,
//   //           },
//   //         },
//   //       ],
//   //     },
//   //   },
//   // ];
//   const pipeline = [
//     { $match: match },

//     // lookup campaign & contact (same as your pipeline)
//     {
//       $lookup: {
//         from: "campaigns",
//         localField: "campaignId",
//         foreignField: "_id",
//         as: "campaign",
//       },
//     },
//     { $unwind: "$campaign" },

//     {
//       $lookup: {
//         from: "contacts",
//         localField: "contact",
//         foreignField: "phoneNumber",
//         as: "contactData",
//       },
//     },
//     { $unwind: { path: "$contactData", preserveNullAndEmptyArrays: true } },

//     // Deduplicate after joins (keep first doc for each contact+messageId)
//     {
//       $group: {
//         _id: { contact: "$contact", messageId: "$messageId" },
//         doc: { $first: "$$ROOT" },
//       },
//     },
//     { $replaceRoot: { newRoot: "$doc" } },

//     // Normalize status fields to lowercase for safe comparisons
//     {
//       $addFields: {
//         status_lc: { $toLower: { $ifNull: ["$status", ""] } },
//         whatsappStatus_lc: { $toLower: { $ifNull: ["$whatsappStatus", ""] } },
//       },
//     },

//     {
//       $facet: {
//         groupedData: [
//           {
//             $group: {
//               _id: {
//                 campaignId: "$campaignId",
//                 campaignName: "$campaign.name",
//                 message: "$campaign.message",
//                 date: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
//               },
//               logs: {
//                 $push: {
//                   contact: "$contact",
//                   status: "$status",
//                   messageId: "$messageId",
//                   date: "$date",
//                   whatsappStatus: "$whatsappStatus",
//                   whatsappStatusDate: "$whatsappStatusDate",
//                   fullName: {
//                     $cond: {
//                       if: {
//                         $and: [
//                           { $ifNull: ["$contactData.fname", false] },
//                           { $ifNull: ["$contactData.lname", false] },
//                         ],
//                       },
//                       then: {
//                         $concat: [
//                           "$contactData.fname",
//                           " ",
//                           "$contactData.lname",
//                         ],
//                       },
//                       else: "$contact",
//                     },
//                   },
//                 },
//               },
//             },
//           },
//           {
//             $project: {
//               _id: 0,
//               campaignId: "$_id.campaignId",
//               campaignName: "$_id.campaignName",
//               message: "$_id.message",
//               date: "$_id.date",
//               logs: { $slice: ["$logs", skip, limit] },
//             },
//           },
//           { $sort: { date: 1 } },
//         ],

//         overallCounts: [
//           {
//             $group: {
//               _id: null,
//               total: { $sum: 1 },
//               // counts from `status` field (sent/failed)
//               sent: {
//                 $sum: { $cond: [{ $eq: ["$status_lc", "sent"] }, 1, 0] },
//               },
//               failed: {
//                 $sum: { $cond: [{ $eq: ["$status_lc", "failed"] }, 1, 0] },
//               },

//               // counts from `whatsappStatus` field (delivered/read/failed)
//               delivered: {
//                 $sum: {
//                   $cond: [{ $eq: ["$whatsappStatus_lc", "delivered"] }, 1, 0],
//                 },
//               },
//               read: {
//                 $sum: {
//                   $cond: [{ $eq: ["$whatsappStatus_lc", "read"] }, 1, 0],
//                 },
//               },
//               whatsappFailed: {
//                 $sum: {
//                   $cond: [{ $eq: ["$whatsappStatus_lc", "failed"] }, 1, 0],
//                 },
//               },
//             },
//           },
//           {
//             $project: {
//               _id: 0,
//               total: 1,
//               sent: 1,
//               failed: 1,
//               delivered: 1,
//               read: 1,
//               whatsappFailed: 1,
//             },
//           },
//         ],
//       },
//     },
//   ];

//   const result = await CampaignLogModel.aggregate(pipeline);
//   const { groupedData, overallCounts } = result[0];

//   return {
//     data: groupedData,
//     counts: overallCounts[0] || {
//       total: 0,
//       sent: 0,
//       failed: 0,
//       delivered: 0,
//       read: 0,
//     },
//   };
// };

exports.getCampaignReports = async ({ campaignId, user }) => {
  let admin_id;
  if (user?.type === "Admin") {
    admin_id = user?._id;
  } else if (user?.type === "Admin2") {
    admin_id = user?.main_admin_id;
  }
  const objectId = new mongoose.Types.ObjectId(campaignId);

  const match = { campaignId: objectId, admin_id: admin_id };

  const pipeline = [
    { $match: match },

    // Lookup campaign & contact
    {
      $lookup: {
        from: "campaigns",
        localField: "campaignId",
        foreignField: "_id",
        as: "campaign",
      },
    },
    { $unwind: "$campaign" },

    {
      $lookup: {
        from: "contacts",
        localField: "contact",
        foreignField: "phoneNumber",
        as: "contactData",
      },
    },
    { $unwind: { path: "$contactData", preserveNullAndEmptyArrays: true } },

    // Deduplicate after joins (keep first doc for each contact+messageId)
    {
      $group: {
        _id: { contact: "$contact", messageId: "$messageId" },
        doc: { $first: "$$ROOT" },
      },
    },
    { $replaceRoot: { newRoot: "$doc" } },

    // Normalize status fields to lowercase for safe comparisons
    {
      $addFields: {
        status_lc: { $toLower: { $ifNull: ["$status", ""] } },
        whatsappStatus_lc: { $toLower: { $ifNull: ["$whatsappStatus", ""] } },
      },
    },

    {
      $facet: {
        groupedData: [
          {
            $group: {
              _id: {
                campaignId: "$campaignId",
                campaignName: "$campaign.name",
                message: "$campaign.message",
                date: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
              },
              logs: {
                $push: {
                  contact: "$contact",
                  status: "$status",
                  messageId: "$messageId",
                  date: "$date",
                  whatsappStatus: "$whatsappStatus",
                  whatsappStatusDate: "$whatsappStatusDate",
                  fullName: {
                    $cond: {
                      if: {
                        $and: [
                          { $ifNull: ["$contactData.fname", false] },
                          { $ifNull: ["$contactData.lname", false] },
                        ],
                      },
                      then: {
                        $concat: [
                          "$contactData.fname",
                          " ",
                          "$contactData.lname",
                        ],
                      },
                      else: "$contact",
                    },
                  },
                },
              },
            },
          },
          {
            $project: {
              _id: 0,
              campaignId: "$_id.campaignId",
              campaignName: "$_id.campaignName",
              message: "$_id.message",
              date: "$_id.date",
              logs: 1, // Return all logs without pagination
            },
          },
          { $sort: { date: 1 } },
        ],

        overallCounts: [
          {
            $group: {
              _id: null,
              total: { $sum: 1 },
              // Counts from `status` field (sent/failed)
              sent: {
                $sum: { $cond: [{ $eq: ["$status_lc", "sent"] }, 1, 0] },
              },
              failed: {
                $sum: { $cond: [{ $eq: ["$status_lc", "failed"] }, 1, 0] },
              },
              // Counts from `whatsappStatus` field (delivered/read/failed)
              delivered: {
                $sum: {
                  $cond: [{ $eq: ["$whatsappStatus_lc", "delivered"] }, 1, 0],
                },
              },
              read: {
                $sum: {
                  $cond: [{ $eq: ["$whatsappStatus_lc", "read"] }, 1, 0],
                },
              },
              whatsappFailed: {
                $sum: {
                  $cond: [{ $eq: ["$whatsappStatus_lc", "failed"] }, 1, 0],
                },
              },
            },
          },
          {
            $project: {
              _id: 0,
              total: 1,
              sent: 1,
              failed: 1,
              delivered: 1,
              read: 1,
              whatsappFailed: 1,
            },
          },
        ],
      },
    },
  ];

  const result = await CampaignLogModel.aggregate(pipeline);
  const { groupedData, overallCounts } = result[0];

  return {
    data: groupedData,
    counts: overallCounts[0] || {
      total: 0,
      sent: 0,
      failed: 0,
      delivered: 0,
      read: 0,
      whatsappFailed: 0,
    },
  };
};
exports.fetchLogsByCampaignId = async (campaignId) => {
  return await CampaignLogModel.find({ campaignId }).sort({ date: -1 });
};

exports.getDashboardCounts = async () => {
  const summary = await CampaignLogModel.aggregate([
    {
      $group: {
        _id: "$status",
        count: { $sum: 1 },
      },
    },
  ]);

  return summary.reduce((acc, item) => {
    acc[item._id] = item.count;
    return acc;
  }, {});
};

// exports.getAllCampaign = async (user) => {
//   try {
//     let query = {};
//     if(user.type === 'Admin'){
//       query = {
//         admin_id: user._id,
//       }
//     }else if(user.type === 'Admin2'){
//       query = {
//         admin_id: user.main_admin_id,
//       }
//     }
//     const campaignData = await campaignModel.find(query).sort({ createdAt: -1 });
//     if (!campaignData) {
//       return {
//         success: false,
//         message: "No campaign found",
//         status: 404,
//       };
//     }
//     return {
//       success: true,
//       message: "Campaign found",
//       status: 200,
//       data: campaignData,
//     };
//   } catch (error) {
//     console.log(error);
//     return {
//       success: false,
//       message: "Internal Server Error",
//       status: 500,
//     };
//   }
// };

exports.getAllCampaign = async (user) => {
  try {
    let query = {};
    if (user.type === "Admin") {
      query = { admin_id: user._id };
    } else if (user.type === "Admin2") {
      query = { admin_id: user.main_admin_id };
    }

    // Fetch campaigns
    const campaigns = await campaignModel
      .find(query)
      .populate("campaign_created_by", "name")
      .sort({ createdAt: -1 })
      .lean();

    if (!campaigns.length) {
      return {
        success: false,
        message: "No campaign found",
        status: 404,
      };
    }

    // Get all campaignIds to query CampaignLog
    const campaignIds = campaigns.map((c) => c._id);

    // Aggregate sent/failed counts grouped by campaignId
    // Replace your aggregate with this:
    const logCounts = await CampaignLogModel.aggregate([
      { $match: { campaignId: { $in: campaignIds } } },
      {
        $group: {
          _id: "$campaignId",
          sent: { $sum: { $cond: [{ $eq: ["$status", "sent"] }, 1, 0] } },
          failed: { $sum: { $cond: [{ $eq: ["$status", "failed"] }, 1, 0] } },
          // optional: count delivered/read if you want
          delivered: {
            $sum: { $cond: [{ $eq: ["$whatsappStatus", "delivered"] }, 1, 0] },
          },
        },
      },
    ]);

    // convert result into map
    const countsMap = {};
    for (const r of logCounts) {
      countsMap[r._id.toString()] = {
        sent: r.sent || 0,
        failed: r.failed || 0,
        delivered: r.delivered || 0,
      };
    }

    // Merge counts into campaign data
    const enrichedCampaigns = campaigns.map((campaign) => ({
      ...campaign,
      sentCount: countsMap[campaign._id.toString()]?.sent || 0,
      failedCount: countsMap[campaign._id.toString()]?.failed || 0,
    }));

    return {
      success: true,
      message: "Campaigns found",
      status: 200,
      data: enrichedCampaigns,
    };
  } catch (error) {
    console.error("Error in getAllCampaign:", error);
    return {
      success: false,
      message: "Internal Server Error",
      status: 500,
    };
  }
};

exports.sendSingleMessage = async (
  {
    to,
    templateId,
    templateName,
    fromNumberId,
    languageCode,
    parameters, // { header, body, footer, buttons }
  },
  user
) => {
  // Step 1: Get template
  const template = await getTemplates(user);
  const templateDetails = template?.data?.data?.find(
    (tpl) => tpl.id === templateId
  );
  if (!templateDetails) throw new Error("Template not found");

  const message = templateDetails.components;

  // Step 2: Prepare formattedComponents
  const formattedComponents = [];
  console.log("📦 Parameters:", parameters);

  // Header
  if (parameters.header) {
    const { type, value, filename } = parameters.header;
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

  // Body (POSITIONAL)
  if (Array.isArray(parameters.body) && parameters.body.length > 0) {
    formattedComponents.push({
      type: "body",
      parameters: parameters.body.map((text) => ({
        type: "text",
        text,
      })),
    });
  }

  // Footer (optional - not dynamic)
  if (parameters.footer) {
    formattedComponents.push({
      type: "footer",
      parameters: [{ type: "text", text: parameters.footer }],
    });
  }

  // Buttons (only Quick Reply supports parameters)
  if (Array.isArray(parameters.buttons) && parameters.buttons.length > 0) {
    formattedComponents.push({
      type: "button",
      sub_type: "quick_reply",
      index: "0",
      parameters: parameters.buttons.map((btn) => ({
        type: "payload",
        payload: btn.payload,
      })),
    });
  }

  console.log(
    "✅ Final components:",
    JSON.stringify(formattedComponents, null, 2)
  );

  // Step 3: Call WhatsApp API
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

  console.log("🚀 WhatsApp Payload:", JSON.stringify(data, null, 2));

  const config = await getApiSetup(user);
  const headers = {
    Authorization: `Bearer ${config.token}`,
    "Content-Type": "application/json",
  };

  const response = await axios.post(
    `${config.baseUrl}/${config.apiVersion}/${config.phoneNumberId}/messages`,
    data,
    { headers }
  );

  const messageId = response.data?.messages?.[0]?.id;
  const status = response.status === 200 ? "sent" : "failed";
  let admin_id;
  if (user.type == "Admin") {
    admin_id = user._id;
  } else if (user.type == "Admin2") {
    admin_id = user.main_admin_id;
  }
  await ContactModel.findOneAndUpdate(
    { phoneNumber: to, admin_id: admin_id },
    { lastMessageTime: new Date() },
    { new: true }
  );
  // Step 4: Save log
  // await CampaignLogModel.create({
  //   campaignId: null,
  //   contact: to,
  //   status,
  //   messageId,
  //   date: new Date(),
  //   type: "single",
  //   templateName,
  //   message,
  //   admin_id,
  // });
  await MessageModel.create({
    to: to,
    from: user.registeredNumber,
    text: "Single Template Message send",
    type: "single_template",
    status,
    messageId,
    timestamp: new Date(),
    direction: "outbound",
    templateName,
    admin_id,
  });

  return {
    status,
    messageId,
  };
};
