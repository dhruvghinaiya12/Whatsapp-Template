const campaignService = require("../services/campaignServices");
const dashboardService = require("../services/dashboardService");
const Campaign = require("../models/campaignModel");
const { getTemplates } = require("../services/templateServices");

// exports.sendCampaign = async (req, res) => {
//   try {
//     const user = req.user;
//     console.log("req.body",req.body);
//     const result = await campaignService.sendBulkMessages(req.body,user);

//     res.json({ success: true, result });
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// };
exports.sendCampaign = async (req, res) => {
  try {
    const user = req.user;
    const { scheduledAt } = req.body;
    console.log("scheduledAt",scheduledAt);
    
    let result;
    if (scheduledAt) {
      // Save campaign as scheduled
      const campaign = await Campaign.create({
        ...req.body,
        status: "scheduled",
        scheduledAt,
        admin_id: user.type === "Admin" ? user._id : user.main_admin_id,
        campaign_created_by: user._id,
      });

      result = {
        campaignId: campaign._id,
        message: "Campaign scheduled successfully",
      };
    } else {
      // Send instantly (your current flow)
      result = await campaignService.sendBulkMessages(req.body, user);
    }

    return res.json({ success: true, result });
  } catch (err) {
    console.error("sendCampaign error:", err);
    return res.status(500).json({ error: err.message });
  }
};

exports.getAllCampaign = async (req, res) => {
  try {
    const user = req.user;
    const result = await campaignService.getAllCampaign(user);
    res.json({ success: true, result });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: err.message });
  }
};

// controllers/campaignReport.controller.js
exports.getCampaignReport = async (req, res) => {
  try {
    const user = req.user;
    const report = await campaignService.getCampaignReport(user);
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// updated controller, campaign report with pagination ,and filtering and searching
// exports.getCampaignReports = async (req, res) => {
//   try {
//     const user = req.user;
//     const { id: campaignId } = req.params;
//     const {
//       search = '',
//       status,
//       startDate,
//       endDate,
//       page = 1,
//       limit = 10,
//     } = req.query;

//     const report = await campaignService.getCampaignReports({
//       campaignId,
//       search,
//       status,
//       startDate,
//       endDate,
//       page: parseInt(page, 10) || 1,
//       limit: parseInt(limit, 10) || 10,
//       user,
//     });

//     res.status(200).json({
//       success: true,
//       message: 'Campaign report fetched successfully.',
//       data: report.data || [],
//       counts: report.counts || { total: 0, sent: 0, failed: 0 },
//     });
//   } catch (err) {
//     console.error('Error fetching campaign reports:', err);
//     res.status(500).json({
//       success: false,
//       message: 'An error occurred while fetching campaign reports.',
//       error: err.message,
//     });
//   }
// };

exports.getCampaignReports = async (req, res) => {
  try {
    const user = req.user;
    const { id: campaignId } = req.params;

    const report = await campaignService.getCampaignReports({
      campaignId,
      user,
    });

    res.status(200).json({
      success: true,
      message: "Campaign report fetched successfully.",
      data: report.data || [],
      counts: report.counts || { total: 0, sent: 0, failed: 0 },
    });
  } catch (err) {
    console.error("Error fetching campaign reports:", err);
    res.status(500).json({
      success: false,
      message: "An error occurred while fetching campaign reports.",
      error: err.message,
    });
  }
};


exports.getCampaignLogs = async (req, res) => {
  try {
    const { campaignId } = req.params;
    const logs = await campaignService.fetchLogsByCampaignId(campaignId);
    res.json({ success: true, logs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getDashboardSummary = async (req, res) => {
  try {
    const user = req.user;
    const counts = await dashboardService.getDashboardCounts(user);
    res.json({ success: true, counts });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.sendSingleMessage = async (req, res) => {
  try {
    const user = req.user;
    const result = await campaignService.sendSingleMessage(req.body, user);
    res.status(200).json({ success: true, ...result });
  } catch (error) {
    console.error("❌ Error sending single message:", error.message);
    res.status(500).json({ success: false, error: error.message });
  }
};
