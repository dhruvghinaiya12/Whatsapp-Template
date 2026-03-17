const authService = require('../../services/auth/authServices');

// ============= Register API ================
exports.register = async (req, res) => {
    const { email, phoneNumber, name, type, branch, password } = req.body;

    try {
        const result = await authService.register(email, phoneNumber, name, type, branch, password);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ============= Login API ================
exports.requestOtp = async (req, res) => {
    const { email, password } = req.body;

    try {
        const result = await authService.requestOtp(email, password);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ============= Login API ================
// exports.requestOtp = async (req, res) => {
//     const { email } = req.body;

//     try {
//         console.log("email", email);
//         const result = await authService.requestOtp(email);
//         return res.status(result.status).json(result);
//     } catch (error) {
//         console.error(error);
//         return res.status(500).json({
//             message: "Internal Server Error",
//             success: false,
//         });
//     }
// };

// ============= Verify OTP API ================
exports.verifyOtp = async (req, res) => {
    const { email, otp } = req.body;

    try {
        const result = await authService.verifyOtp(email, otp);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// ======= Update Auth Data =======
exports.UpdateAuth = async (req, res) => {
    const { authId, phoneNumber, email, type, name, password, branch } = req.body;

    try {
        const result = await authService.UpdateAuth(authId, phoneNumber, email, type, name, password, branch);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

// ======= Delete Auth Data =======
exports.DeleteAuth = async (req, res) => {
    const authId = req.params.id

    try {
        const result = await authService.DeleteAuth(authId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

// ======= View All Auth Data =======
exports.ViewAuth = async (req, res) => {
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;

        const result = await authService.ViewAuth(page, limit);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}
exports.ViewAuths = async (req, res) => {
    try {
        const result = await authService.ViewAuths();
        return res.status(result.status).json(result);
    }   catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

// ========== Search All Auth ==========
exports.searchAuth = async (req, res) => {
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const searchQuery = req.query.search || '';

        const result = await authService.searchAuth(page, limit, searchQuery);

        return res.status(result.status).json(result);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

exports.getRegisteredCounselor = async (req, res) => {
    try {

        const result = await authService.getRegisteredCounselor();

        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

// exports.searchRegisteredCounselor = async (req, res) => {
//     try {
//         const page = parseInt(req.query.page, 10) || 1;
//         const limit = parseInt(req.query.limit, 10) || 10;
//         const searchQuery = req.query.search || '';

// const result = await authService.searchRegisteredCounselor(page,limit,searchQuery);

//         return res.status(result.status).json(result);
//     } catch (error) {
//         console.error(error);
//         return res.status(500).json({
//             message: "Internal Server Error",
//             success: false,
//         });
//     }
// }

// =========== search councelor =========
exports.searchCounselorsByName = async (req, res) => {
    try {
        const searchQuery = req.query.search || '';

        const result = await authService.searchCounselorsByName(searchQuery);

        return res.status(result.status).json(result);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

exports.getAuthData = async (req, res) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1]; // "Bearer <token>" => extract "<token>"

        if (!token) {
            return res.status(401).json({ message: "Token is required", success: false });
        }

        const result = await authService.getAuthData(token);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

exports.setemergencyOtp = async (req, res) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1]; // "Bearer <token>" => extract "<token>"
        if (!token) {
            return res.status(401).json({ message: "Token is required", success: false });
        }
        const { otp } = req.body;
        const result = await authService.setemergencyOtp(token, otp);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

exports.getemergencyOtp = async (req, res) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1]; // "Bearer <token>" => extract "<token>"
        if (!token) {
            return res.status(401).json({ message: "Token is required", success: false });
        }
        const result = await authService.getemergencyOtp(token);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

exports.updateEmergencyOtp = async (req, res) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1]; // "Bearer <token>" => extract "<token>"
        if (!token) {
            return res.status(401).json({ message: "Token is required", success: false });
        }
        const { otp } = req.body;
        const otpId = req.params.otpId;
        const result = await authService.updateEmergencyOtp(token, otp, otpId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

exports.deleteEmergencyOtp = async (req, res) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1]; // "Bearer <token>" => extract "<token>"
        if (!token) {
            return res.status(401).json({ message: "Token is required", success: false });
        }
        const otpId = req.params.otpId;
        const result = await authService.deleteEmergencyOtp(token, otpId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}
