const authModel = require("../../models/auth/authModel");
const planModel = require("../../models/Subscription/subscription");
const branchModel = require("../../models/master/master.branch.model");
const contactModel = require("../../models/contactModel");
const groupModel = require("../../models/groupModel");
const campaignModel = require("../../models/campaignModel");

async function getAdmins(page, limit, searchQuery, planId, isActive) {
  try {
    page = Math.max(parseInt(page, 10), 1);
    limit = Math.max(parseInt(limit, 10), 1);
    const skip = (page - 1) * limit;

    let searchFilter = {
      $and: [{ type: "Admin" }],
    };

    if (searchQuery) {
      const searchConditions = {
        $or: [
          { name: { $regex: searchQuery, $options: "i" } },
          { email: { $regex: searchQuery, $options: "i" } },
          { phoneNumber: { $regex: searchQuery, $options: "i" } },
        ],
      };
      searchFilter.$and.push(searchConditions);
    }

    if (planId) {
      searchFilter.$and.push({ planId: planId });
    }

    if (isActive !== undefined) {
      searchFilter.$and.push({ isActive: isActive });
    }

    const total = await authModel.countDocuments(searchFilter);

    const admins = await authModel
      .find(searchFilter)
      .skip(skip)
      .limit(limit)
      .populate("planId")
      .populate("admin_created_by", "name");

    if (admins.length === 0) {
      return {
        success: false,
        message: "No Admins found.",
        status: 404,
      };
    }

    // Get counts for each admin
    const adminsWithCounts = await Promise.all(
      admins.map(async (admin) => {
        const branchCount = await branchModel.countDocuments({
          admin_id: admin._id,
        });
        const contactCount = await contactModel.countDocuments({
          admin_id: admin._id,
        });
        const groupCount = await groupModel.countDocuments({
          admin_id: admin._id,
        });
        const campaignCount = await campaignModel.countDocuments({
          admin_id: admin._id,
        });
        return {
          ...admin.toObject(),
          branchCount,
          contactCount,
          groupCount,
          campaignCount,
        };
      })
    );

    return {
      success: true,
      message: "Admins fetched successfully.",
      AuthData: adminsWithCounts,
      totalCount: total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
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

async function getManagersByAdmin(page, limit, searchQuery, adminId) {
  try {
    page = Math.max(parseInt(page, 10), 1);
    limit = Math.max(parseInt(limit, 10), 1);
    const skip = (page - 1) * limit;

    let searchFilter = {
      $and: [{ type: "Manager" }, { admin_id: adminId }],
    };

    if (searchQuery) {
      const searchConditions = {
        $or: [
          { name: { $regex: searchQuery, $options: "i" } },
          { email: { $regex: searchQuery, $options: "i" } },
          { phoneNumber: { $regex: searchQuery, $options: "i" } },
        ],
      };
      searchFilter.$and.push(searchConditions);
    }

    const total = await authModel.countDocuments(searchFilter);

    const authData = await authModel.find(searchFilter).skip(skip).limit(limit);

    if (authData.length === 0) {
      return {
        success: false,
        message: "No Managers found for this Admin.",
        status: 404,
      };
    }

    return {
      success: true,
      message: "Managers fetched successfully.",
      AuthData: authData,
      totalCount: total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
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

async function getExpiredAdmins(page, limit, searchQuery, planId) {
  try {
    page = Math.max(parseInt(page, 10), 1);
    limit = Math.max(parseInt(limit, 10), 1);
    const skip = (page - 1) * limit;
    const currentDate = new Date();

    let searchFilter = {
      $and: [{ type: "Admin" }, { endDate: { $lt: currentDate } }],
    };

    if (searchQuery) {
      const searchConditions = {
        $or: [
          { name: { $regex: searchQuery, $options: "i" } },
          { email: { $regex: searchQuery, $options: "i" } },
          { phoneNumber: { $regex: searchQuery, $options: "i" } },
        ],
      };
      searchFilter.$and.push(searchConditions);
    }

    if (planId) {
      searchFilter.$and.push({ planId: planId });
    }

    const total = await authModel.countDocuments(searchFilter);

    const expiredAdmins = await authModel
      .find(searchFilter)
      .skip(skip)
      .limit(limit)
      .populate("planId")
      .populate("admin_created_by", "name") // Optional: populate plan details
      .sort({ endDate: -1 });

    if (expiredAdmins.length === 0) {
      return {
        success: false,
        message: "No expired admins found.",
        status: 404,
      };
    }

    return {
      success: true,
      message: "Expired admins fetched successfully.",
      data: expiredAdmins,
      totalCount: total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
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

async function superAdminDashboard() {
  try {
    const totalPlans = await planModel.countDocuments();
    const activeAdmin = await authModel.countDocuments({
      type: "Admin",
      isActive: true,
    });
    const expiredAdmin = await authModel.countDocuments({
      type: "Admin",
      isActive: false,
    });
    return {
      success: true,
      totalPlans,
      activeAdmin,
      expiredAdmin,
      message: "Dashboard fetched successfully",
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

async function addSuperAdmin(name, email, phoneNumber, password, user) {
  try {
    const existingUser = await authModel.findOne({ email });
    if (existingUser) {
      return {
        success: false,
        message: "User already exists",
        status: 400,
      };
    }
    if (user.type !== "SuperAdmin") {
      return {
        success: false,
        message: "You are not authorized to add a super admin",
        status: 403,
      };
    }
    const newUser = new authModel({
      name,
      email,
      phoneNumber,
      password,
      type: "SuperAdmin2",
      master_admin_id: user._id,
    });
    await newUser.save();
    return {
      success: true,
      message: "Super admin added successfully",
      status: 201,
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

async function deleteSuperAdmin(id, user) {
  try {
    if (user.type !== "SuperAdmin") {
      return {
        success: false,
        message: "You are not authorized to delete a super admin",
        status: 403,
      };
    }
    const existingUser = await authModel.findById(id);
    if (!existingUser) {
      return {
        success: false,
        message: "User does not exist",
        status: 404,
      };
    }
    await authModel.findByIdAndDelete(id);
    return {
      success: true,
      message: "Super admin deleted successfully",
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

async function updateSuperAdmin(id, name, email, phoneNumber, password, user) {
  try {
    if (user.type !== "SuperAdmin") {
      return {
        success: false,
        message: "You are not authorized to update a super admin",
        status: 403,
      };
    }
    const existingUser = await authModel.findById(id);
    if (!existingUser) {
      return {
        success: false,
        message: "User does not exist",
        status: 404,
      };
    }

    existingUser.name = name || existingUser.name;
    existingUser.email = email || existingUser.email;
    existingUser.phoneNumber = phoneNumber || existingUser.phoneNumber;
    existingUser.password = password || existingUser.password;

    await existingUser.save();

    return {
      success: true,
      message: "Super admin updated successfully",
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

async function getSuperAdminById(id, user) {
  try {
    if (user.type !== "SuperAdmin") {
      return {
        success: false,
        message: "You are not authorized to get a super admin",
        status: 403,
      };
    }
    const existingUser = await authModel.findById(id);
    if (!existingUser) {
      return {
        success: false,
        message: "User does not exist",
        status: 404,
      };
    }
    return {
      success: true,
      message: "Super admin fetched successfully",
      data: existingUser,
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

async function getAllSuperAdmins(user) {
  try {
    if (user.type !== "SuperAdmin") {
      return {
        success: false,
        message: "You are not authorized to get all super admins",
        status: 403,
      };
    }
    const existingUser = await authModel.find({ type: "SuperAdmin2" });
    if (!existingUser) {
      return {
        success: false,
        message: "User does not exist",
        status: 404,
      };
    }
    return {
      success: true,
      message: "Super admins fetched successfully",
      data: existingUser,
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
module.exports = {
  getAdmins,
  getManagersByAdmin,
  getExpiredAdmins,
  superAdminDashboard,
  addSuperAdmin,
  deleteSuperAdmin,
  updateSuperAdmin,
  getSuperAdminById,
  getAllSuperAdmins,
};
