const CampaignLog = require('../models/CampaignLogModel');
const Contact = require('../models/contactModel');
const campaignSchema = require('../models/campaignModel');

// exports.getDashboardCounts = async (user) => {
//   let query = {};
//   if(user.type === 'Admin'){
//     query = {
//       admin_id: user._id,
//     }
//   }else if(user.type === 'Admin2'){
//     query = {
//       admin_id: user.main_admin_id,
//     }
//   }
//   const totalSubscibedContacts = await Contact.countDocuments({isSubscribed:true,admin_id:query.admin_id});
//   const totalUnsubscibedContacts = await Contact.countDocuments({isSubscribed:false,admin_id:query.admin_id});
//   const totalCampaigns = await campaignSchema.countDocuments(query);
//   const summary = await CampaignLog.aggregate([
//     {
//       $group: {
//         _id: '$status',
//         count: { $sum: 1 }
//       }
//     }
//   ]);

//   return {
//     totalSubscibedContacts,
//     totalUnsubscibedContacts,
//     totalCampaigns,
//     summary: summary.reduce((acc, item) => {
//       acc[item._id] = item.count;
//       return acc;
//     }, {}),
//   };
// };

exports.getDashboardCounts = async (user) => {
  let query = {};
  if (user.type === 'Admin') {
    query = {
      admin_id: user._id,
    };
  } else if (user.type === 'Admin2') {
    query = {
      admin_id: user.main_admin_id,
    };
  }

  const totalSubscibedContacts = await Contact.countDocuments({
    isSubscribed: true,
    admin_id: query.admin_id,
  });

  const totalUnsubscibedContacts = await Contact.countDocuments({
    isSubscribed: false,
    admin_id: query.admin_id,
  });

  const totalCampaigns = await campaignSchema.countDocuments(query);

  const summary = await CampaignLog.aggregate([
    {
      $match: {
        admin_id: query.admin_id, // ⬅️ Only include logs for this admin
      },
    },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
  ]);

  return {
    totalSubscibedContacts,
    totalUnsubscibedContacts,
    totalCampaigns,
    summary: summary.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {}),
  };
};
