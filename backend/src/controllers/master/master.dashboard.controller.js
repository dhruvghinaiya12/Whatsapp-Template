const dashboardServices = require('../../services/master/master.dashboard.services');

exports.dashboardCounts = async (req, res) => {
    try {
        const user = req.user;
        const result = await dashboardServices.dashboardCounts(user);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};
