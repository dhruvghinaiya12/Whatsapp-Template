const BranchService = require('../../services/master/master.branch.services');

// =========== Add Branch ===========
exports.addBranch = async (req, res) => {
  const { branchName, branchLocation } = req.body;
  const user = req.user;  // Get the user from the request object

  try {
    const result = await BranchService.addBranch(branchName, branchLocation, user);
    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// =========== Get All Branches ===========
exports.getAllBranches = async (req, res) => {
  try {
    const user = req.user;  // User is added from auth middleware
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;

    const result = await BranchService.getAllBranches(user, page, limit);

    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// =========== Get All Branches For DropDown ===========
exports.dropDownGetAllBranches = async (req, res) => {
  const user = req.user;

  try {
    const result = await BranchService.dropDownGetAllBranches(user);
    return res.status(result.status).json(result);

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// =========== Get Branch By Id ===========
exports.getBranchById = async (req, res) => {
  const branchId = req.params.id;
  const user = req.user;

  try {
    const result = await BranchService.getBranchById(branchId, user);
    return res.status(result.status).json(result);

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};


// =========== Update Branch ===========
exports.updateBranch = async (req, res) => {
  const { branchId, branchName, branchLocation } = req.body;
  const user = req.user;

  try {
    const result = await BranchService.updateBranch(branchId, branchName, branchLocation, user);
    return res.status(result.status).json(result);
  } catch (error) {
    console.error("Error in updateBranch controller:", error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};


// =========== Delete Branch ===========
exports.deleteBranch = async (req, res) => {
  const branchId = req.params.id;
  const user = req.user;

  try {
    const result = await BranchService.deleteBranch(branchId, user);
    return res.status(result.status).json(result);

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};


// =========== Search Branch ===========
exports.searchBranch = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const searchQuery = req.query.search || '';
    const user = req.user;

    const result = await BranchService.searchBranch(page, limit, searchQuery, user);
    return res.status(result.status).json(result);

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};


// =========== Search Branch For DropDown ===========
exports.searchBranchForDropDown = async (req, res) => {
  try {
    const searchQuery = req.query.search || '';
    const user = req.user;

    const result = await BranchService.searchBranchForDropDown(searchQuery, user);
    return res.status(result.status).json(result);

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

