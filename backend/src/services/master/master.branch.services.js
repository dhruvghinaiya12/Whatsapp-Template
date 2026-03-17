const branchModel = require('../../models/master/master.branch.model');
const authModel = require('../../models/auth/authModel');
// ========== Add Branch ==========
async function addBranch(branchName, branchLocation, user) {
    try {
        let admin_id;
        let branch_created_by;
        if (user.type === 'Admin') {
            admin_id = user._id;
            branch_created_by = user._id;
        } else if (user.type === 'Admin2') {
            admin_id = user.main_admin_id;
            branch_created_by = user._id;
        }
        if (user.type === 'Admin' || user.type === 'Admin2') {
            const existingBranch = await branchModel.findOne({ branchName: branchName, admin_id: admin_id });

            if (existingBranch) {
                return {
                    success: false,
                    message: "BRANCH ALREADY REGISTERED!",
                    status: 409,
                };
            }

            const newBranch = new branchModel({
                branchName,
                branchLocation,
                admin_id,
                branch_created_by
            });

            await newBranch.save();

            return {
                success: true,
                message: "BRANCH REGISTERED SUCCESSFULLY",
                Branch: newBranch,
                status: 201,
            };
        }
        return {
            success: false,
            message: "YOU CAN NOT ADD BRANCH!",
            status: 403,
        }
    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

// ========== Get All Branches ==========
async function getAllBranches(user, page, limit) {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);

        const skip = (page - 1) * limit;
        // const total = await branchModel.countDocuments();

        let branches;

        if (user.type === 'Admin') {
            // Admin can see all branches they created
            branches = await branchModel.find({ admin_id: user._id }).skip(skip).limit(limit);
        } else if (user.type === 'Admin2') {
            branches = await branchModel.find({ admin_id: user.main_admin_id }).skip(skip).limit(limit);
        } else {
            return {
                success: false,
                message: "Unauthorized",
                status: 403,  // Unauthorized error if user type doesn't match
            };
        }

        if (branches.length === 0) {
            return {
                success: false,
                message: "No branches found!",
                status: 404,
            };
        }
        const total = branches.length;
        return {
            success: true,
            message: "Branches retrieved successfully",
            branches: branches,
            status: 200,
            totalCount: total,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
        };

    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

// ========== Get All Branches ==========
async function dropDownGetAllBranches(user) {
    try {
        let branches;

        if (user.type === 'Admin') {
            branches = await branchModel.find({ admin_id: user._id });
        } else if (user.type === 'Admin2') {
            branches = await branchModel.find({ admin_id: user.main_admin_id });
        } else {
            return {
                success: false,
                message: "Unauthorized access",
                status: 403,
            };
        }

        if (!branches || branches.length === 0) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        return {
            success: true,
            message: "DATA RETRIEVED SUCCESSFULLY",
            Branches: branches,
            status: 200,
        };

    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}


// ========== Get Branch By Id ==========
async function getBranchById(branchId, user) {
    try {
        const existingBranch = await branchModel.findById(branchId);

        if (!existingBranch) {
            return {
                success: false,
                message: "NO DATA FOUND!",
                status: 404,
            };
        }

        // Access control check
        if (user.type === 'Admin' && existingBranch.admin_id.toString() !== user._id.toString()) {
            return {
                success: false,
                message: "You are not authorized to access this branch.",
                status: 403,
            };
        }

        if (user.type === 'Admin2' && existingBranch.admin_id.toString() !== user.main_admin_id.toString()) {
            return {
                success: false,
                message: "You are not authorized to access this branch.",
                status: 403,
            };
        }

        return {
            success: true,
            message: "DATA RETRIEVED SUCCESSFULLY",
            Branch: existingBranch,
            status: 200,
        };

    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}


// ========== Update Branch ==========
async function updateBranch(branchId, branchName, branchLocation, user) {
    try {
        let admin_id;
        if (user.type === 'Admin') {
            admin_id = user._id;
        } else if (user.type === 'Admin2') {
            admin_id = user.main_admin_id;
        }

        if (user.type === 'Admin' || user.type === 'Admin2') {
            const branch = await branchModel.findById(branchId);
            if (!branch) {
                return {
                    success: false,
                    message: "Branch not found.",
                    status: 404,
                };
            }

            // Check if the branch belongs to the admin
            if (branch.admin_id.toString() !== admin_id.toString()) {
                return {
                    success: false,
                    message: "You are not authorized to update this branch.",
                    status: 403,
                };
            }

            branch.branchName = branchName || branch.branchName;
            branch.branchLocation = branchLocation || branch.branchLocation;
            branch.branch_created_by = user._id;

            await branch.save();

            return {
                success: true,
                message: "BRANCH UPDATED SUCCESSFULLY",
                Branch: branch,
                status: 200,
            };
        }

        return {
            success: false,
            message: "YOU CAN NOT UPDATE BRANCH!",
            status: 403,
        };

    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

// ========== Delete Branch ==========
async function deleteBranch(branchId, user) {
    try {
        let admin_id;
        if (user.type === 'Admin') {
            admin_id = user._id;
        } else if (user.type === 'Admin2') {
            admin_id = user.main_admin_id;
        }

        if (user.type === 'Admin' || user.type === 'Admin2') {
            const branch = await branchModel.findById(branchId);

            if (!branch) {
                return {
                    success: false,
                    message: "BRANCH NOT FOUND!",
                    status: 404,
                };
            }

            // Check if the branch belongs to the admin
            if (branch.admin_id.toString() !== admin_id.toString()) {
                return {
                    success: false,
                    message: "You are not authorized to delete this branch.",
                    status: 403,
                };
            }

            await branchModel.findByIdAndDelete(branchId);

            return {
                success: true,
                message: "BRANCH DELETED SUCCESSFULLY",
                status: 200,
            };
        }

        return {
            success: false,
            message: "YOU CAN NOT DELETE BRANCH!",
            status: 403,
        };

    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

// ========== Search Branch ==========
async function searchBranch(page, limit, searchQuery, user) {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        let searchFilter = { $and: [] };

        // Role-based access
        if (user.type === 'Admin') {
            searchFilter.$and.push({ admin_id: user._id });
        } else if (user.type === 'Admin2') {
            searchFilter.$and.push({ admin_id: user.main_admin_id });
        } else {
            return {
                success: false,
                message: "Unauthorized",
                status: 403,
            };
        }

        // Search criteria
        if (searchQuery) {
            const searchConditions = {
                $or: [
                    { branchName: { $regex: searchQuery, $options: 'i' } },
                    { branchLocation: { $regex: searchQuery, $options: 'i' } },
                ]
            };
            searchFilter.$and.push(searchConditions);
        }

        if (searchFilter.$and.length === 0) {
            searchFilter = {};
        }

        const total = await branchModel.countDocuments(searchFilter);
        const branches = await branchModel.find(searchFilter).skip(skip).limit(limit).populate('branch_created_by','name');

        if (branches.length === 0) {
            return {
                success: false,
                message: "No branches found matching your search criteria.",
                status: 404,
            };
        }

        return {
            success: true,
            message: "BRANCHES RETRIEVED SUCCESSFULLY",
            branches: branches,
            totalCount: total,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            status: 200,
        };

    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

// =========== Search Branch For DropDown ===========
async function searchBranchForDropDown(searchQuery, user) {
    try {
        let searchFilter = { $and: [] };

        // Role-based access
        if (user.type === 'Admin') {
            searchFilter.$and.push({ admin_id: user._id });
        } else if (user.type === 'Admin2') {
            searchFilter.$and.push({ admin_id: user.main_admin_id });
        } else {
            return {
                success: false,
                message: "Unauthorized",
                status: 403,
            };
        }

        // Search conditions
        if (searchQuery) {
            const searchConditions = {
                $or: [
                    { branchName: { $regex: searchQuery, $options: 'i' } },
                    { branchLocation: { $regex: searchQuery, $options: 'i' } },
                ]
            };
            searchFilter.$and.push(searchConditions);
        }

        if (searchFilter.$and.length === 0) {
            searchFilter = {};
        }

        const branches = await branchModel.find(searchFilter);

        if (branches.length === 0) {
            return {
                success: false,
                message: "No branches found matching your search criteria.",
                status: 404,
            };
        }

        return {
            success: true,
            message: "BRANCHES RETRIEVED SUCCESSFULLY",
            Branches: branches,
            status: 200,
        };

    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}


module.exports = { addBranch, getAllBranches, getBranchById, updateBranch, deleteBranch, searchBranch, dropDownGetAllBranches, searchBranchForDropDown };
