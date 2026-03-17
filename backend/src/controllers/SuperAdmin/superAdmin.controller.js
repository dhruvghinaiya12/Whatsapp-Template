const superAdminServices = require('../../services/SuperAdmin/superAdmin.services');

exports.getAdmins = async (req, res) => {
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const searchQuery = req.query.search || '';
        const planId = req.query.planId || null;
        const isActive = req.query.isActive !== undefined ? req.query.isActive === 'true' : undefined;

        const result = await superAdminServices.getAdmins(page, limit, searchQuery, planId, isActive);

        return res.status(result.status).json(result);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

exports.getManagersByAdmin = async (req, res) => {
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const searchQuery = req.query.search || '';
        const adminId = req.params.id;  // Assuming the logged-in user is an Admin
        const result = await superAdminServices.getManagersByAdmin(page, limit, searchQuery, adminId);

        return res.status(result.status).json(result);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

exports.getExpiredAdmins = async (req, res) => {
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const searchQuery = req.query.search || '';
        const planId = req.query.planId || null;

        const result = await superAdminServices.getExpiredAdmins(page, limit, searchQuery, planId);
        return res.status(result.status).json(result);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

exports.superAdminDashboard = async (req, res) => {
    try {
        const result = await superAdminServices.superAdminDashboard();
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

exports.addSuperAdmin = async (req, res) => {
    try {
        const { name, email, phoneNumber, password } = req.body;
        const user = req.user;
        const result = await superAdminServices.addSuperAdmin(name, email, phoneNumber, password, user);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

exports.deleteSuperAdmin = async (req, res) => {
    try {
        const user = req.user;
        const { id } = req.params;
        const result = await superAdminServices.deleteSuperAdmin(id, user);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

exports.updateSuperAdmin = async (req, res) => {
    try {
        const user = req.user;
        const { id } = req.params;
        const { name, email, phoneNumber, password } = req.body;
        const result = await superAdminServices.updateSuperAdmin(id, name, email, phoneNumber, password, user);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

exports.getSuperAdminById = async (req, res) => {
    try {
        const user = req.user;
        const { id } = req.params;
        const result = await superAdminServices.getSuperAdminById(id, user);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

exports.getAllSuperAdmins = async (req, res) => {
    try {
        const user = req.user;
        const result = await superAdminServices.getAllSuperAdmins(user);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}