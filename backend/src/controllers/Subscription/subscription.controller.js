const subscriptionServices = require('../../services/Subscription/subscription.services');

// =========== Add Plan ===========
exports.addPlan = async (req, res) => {
    const user = req.user;
    const { planName, duration, price } = req.body;

    try {
        const result = await subscriptionServices.addPlan(planName, duration, price, user);
        return res.status(result.status).json(result);

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

// =========== Update Plan ===========
exports.updatePlan = async (req, res) => {
    try {
        const user = req.user;
        const id = req.params.id;
        const { planName, duration, price } = req.body;
        const result = await subscriptionServices.updatePlan(id, planName, duration, price, user);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

// =========== Delete Plan ===========
exports.deletePlan = async (req, res) => {
    try {
        const id = req.params.id;
        const result = await subscriptionServices.deletePlan(id);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}

// =========== Get All Plan ===========
exports.getAllPlans = async (req, res) => {
    try {
        const result = await subscriptionServices.getAllPlans();
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
}