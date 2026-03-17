const ContectModel = require("../../models/contactModel");
const GroupModel = require("../../models/groupModel");
const BranchModel = require("../../models/master/master.branch.model");
const jwt = require("jsonwebtoken");

async function dashboardCounts(user) {
  try {
    let contactsFilter = {};

    // Set filters based on user type
    if (user.type === "Admin") {
      contactsFilter.admin_id = user._id;
    } else if (user.type === "Admin2") {
      contactsFilter.admin_id = user.main_admin_id;
    }

    // Count of patients (leads)
    const contactsCount = await ContectModel.countDocuments(contactsFilter);
    const groupCount = await GroupModel.countDocuments(contactsFilter);

    // Count of branches
    let branchFilter = {};
    if (user.type === "Admin") {
      branchFilter.admin_id = user._id;
    } else if (user.type === "Admin2") {
      branchFilter.admin_id = user.main_admin_id;
    }
    const branchCount = await BranchModel.countDocuments(branchFilter);

    return {
      success: true,
      message: "COUNTED SUCCESSFULLY",
      contactsCount,
      groupCount,
      branchCount,
      status: 200,
    };
  } catch (error) {
    console.error("Error:", error);
    return {
      message: "Internal Server Error",
      success: false,
      status: 500,
    };
  }
}

module.exports = { dashboardCounts };
