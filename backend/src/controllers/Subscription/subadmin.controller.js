const subAdminService = require('../../services/Subscription/subadmin.services');

// ============= Register SubAdmin ================
exports.registerSubAdmin = async (req, res) => {
    console.log("req.body", req.body);
    
    const user = req.user;
    const { name, email, phoneNumber, type, planId, startDate, endDate, password,whatsapp_token,facebookAppId,registeredNumber,wabaId,phoneNumberId } = req.body;
    const logo = req.file ? req.file.path : ''; // Get the Cloudinary URL from uploaded file
    try {
        const result = await subAdminService.registerSubAdmin(name, email, phoneNumber, type, planId, startDate, endDate, password, whatsapp_token,facebookAppId,registeredNumber,wabaId,phoneNumberId, logo, user);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error('Error in registerSubAdmin:', error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ============= Login SubAdmin ================
exports.loginSubAdmin = async (req, res) => {
    const { email, password } = req.body;

    try {
        const result = await subAdminService.loginSubAdmin(email, password);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error('Error in loginSubAdmin:', error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ============= Delete SubAdmin ================
exports.deleteSubAdmin = async (req, res) => {
    try {
        const id = req.params.id;
        const result = await subAdminService.deleteSubAdmin(id);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error('Error in loginSubAdmin:', error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

// ============= Update SubAdmin ================
exports.updateSubAdmin = async (req, res) => {

    const user = req.user;
    
    const id = req.params.id;
    const { name, email, phoneNumber, type, planId, startDate, endDate, password, whatsapp_token,facebookAppId,registeredNumber,wabaId,phoneNumberId, isActive } = req.body;
    const logo = req.file ? req.file.path : ''; // Get the Cloudinary URL from uploaded file

    try {
        const result = await subAdminService.updateSubAdmin(id, name, email, phoneNumber, type, planId, startDate, endDate, password, whatsapp_token,facebookAppId,registeredNumber,wabaId,phoneNumberId, isActive, logo, user);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error('Error in updateSubAdmin:', error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// Extra Admin API
// ============= Add Extra Admin (BY ADMIN) ================
exports.addExtraAdmin = async (req, res) => {
    const user = req.user;
    const { name, email, phoneNumber, password } = req.body;
    try {
        const result = await subAdminService.addExtraAdmin(name, email, phoneNumber, password, user);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error('Error in addExtraAdmin:', error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

exports.updateExtraAdmin = async (req, res) => {
    const user = req.user;
    const id = req.params.id;
    const { name, email, phoneNumber, password } = req.body;
    try {
        const result = await subAdminService.updateExtraAdmin(id, name, email, phoneNumber, password, user);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error('Error in updateExtraAdmin:', error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

exports.deleteExtraAdmin = async (req, res) => {
    const user = req.user;
    const id = req.params.id;
    try {
        const result = await subAdminService.deleteExtraAdmin(id, user);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error('Error in deleteExtraAdmin:', error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

exports.getExtraAdmin = async (req, res) => {
    const user = req.user;
    const id = req.params.id;
    try {
        const result = await subAdminService.getExtraAdmin(id, user);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error('Error in getExtraAdmin:', error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

exports.getAllExtraAdmin = async (req, res) => {
    const user = req.user;
    try {
        const result = await subAdminService.getAllExtraAdmin(user);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error('Error in getAllExtraAdmin:', error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

exports.requestPasswordChange = async (req, res) => {
    const user = req.user;
    const { oldPassword, newPassword } = req.body;

    try {
        const result = await subAdminService.requestPasswordChange(user, oldPassword, newPassword);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error('Error in requestPasswordChange:', error);
        return res.status(500).json({ message: "Internal Server Error", success: false });
    }
};

exports.verifyOtpAndChangePassword = async (req, res) => {
    const user = req.user;
    const { otp } = req.body;

    try {
        const result = await subAdminService.verifyOtpAndChangePassword(user, otp);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error('Error in verifyOtpAndChangePassword:', error);
        return res.status(500).json({ message: "Internal Server Error", success: false });
    }
};