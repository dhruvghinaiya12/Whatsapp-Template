const subscriptionModel = require('../../models/Subscription/subscription')

async function addPlan(planName, duration, price, user) {
    try {
        const existingPlan = await subscriptionModel.findOne({ planName });

        if (existingPlan) {
            return {
                success: false,
                message: "PLAN ALREADY REGISTERED!",
                status: 409,
            };
        }

        const newPlan = new subscriptionModel({
            planName,
            duration,
            price,
            plan_created_by: user._id,
        });

        await newPlan.save();

        return {
            success: true,
            message: "PLAN REGISTERED SUCCESSFULLY",
            Branch: newPlan,
            status: 201,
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

async function updatePlan(id, planName, duration, price, user) {
    try {
        const existingPlan = await subscriptionModel.findById(id);

        if (!existingPlan) {
            return {
                success: false,
                message: "PLAN NOT FOUND",
                status: 404
            };
        }

        existingPlan.planName = planName || existingPlan.planName;
        existingPlan.duration = duration || existingPlan.duration;
        existingPlan.price = price || existingPlan.price;
        existingPlan.plan_created_by = user._id;

        await existingPlan.save();

        return {
            success: true,
            message: "PLAN UPDATED SUCCESSFULLY",
            status: 200,
            data: existingPlan
        };
    } catch (error) {
        console.error("Error updating plan:", error);
        return {
            success: false,
            message: "INTERNAL SERVER ERROR",
            status: 500,
            error: error.message
        };
    }
}

async function deletePlan(id) {
    try {
        const existingPlan = await subscriptionModel.findByIdAndDelete(id);

        if (!existingPlan) {
            return {
                success: false,
                message: "PLAN NOT FOUND",
                status: 404
            };
        }

        return {
            success: true,
            message: "PLAN DELETED SUCCESSFULLY",
            status: 200,
            data: existingPlan
        };
    } catch (error) {
        console.error("Error deleting plan:", error);
        return {
            success: false,
            message: "INTERNAL SERVER ERROR",
            status: 500,
            error: error.message
        };
    }
}

const getAllPlans = async () => {
    try {
        const plansData = await subscriptionModel.find().populate('plan_created_by','name');
        if (!plansData) {
            return {
                success: false,
                message: "PLANS NOT FOUND",
                status: 404
            };
        }
        return {
            success: true,
            message: "PLANS GET SUCCESSFULLY",
            status: 200,
            data: plansData
        };
    } catch (error) {
        console.error("Error deleting plan:", error);
        return {
            success: false,
            message: "INTERNAL SERVER ERROR",
            status: 500,
            error: error.message
        };
    }
}

module.exports = {
    addPlan, updatePlan, deletePlan, getAllPlans
}