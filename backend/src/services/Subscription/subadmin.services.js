const authModel = require('../../models/auth/authModel');
const branchModel = require('../../models/master/master.branch.model');
const {sendEmail} = require('../../utils/emailUtils');
const nodemailer = require('nodemailer');
const contactModel = require('../../models/contactModel');
const groupModel = require('../../models/groupModel');
const campaignModel = require('../../models/campaignModel');
const campaignLogModel = require('../../models/CampaignLogModel');

exports.registerSubAdmin = async (name, email, phoneNumber, type, planId, startDate, endDate, password, whatsapp_token,facebookAppId,registeredNumber,wabaId,phoneNumberId, logo, user) => {
    try {
        let super_admin_id;
        let admin_created_by;

        if (user.type === 'SuperAdmin') {
            super_admin_id = user._id;
            admin_created_by = user._id;
        } else if (user.type === 'SuperAdmin2') {
            super_admin_id = user.master_admin_id;
            admin_created_by = user._id;
        }
        const existingUser = await authModel.findOne({ email });
        if (existingUser) {
            return {
                success: false,
                message: "EMAIL ALREADY REGISTERED!",
                status: 409,
            };
        }
        const existingPhoneNumber = await authModel.findOne({ phoneNumber });
        if (existingPhoneNumber) {
            return {
                success: false,
                message: "PHONE NUMBER ALREADY REGISTERED!",
                status: 409,
            };
        }

        const subAdmin = new authModel({
            name,
            email,
            phoneNumber,
            type,
            planId,
            startDate,
            endDate,
            password,
            super_admin_id,
            admin_created_by,
            isActive: true,
            whatsapp_token,
            facebookAppId,
            registeredNumber,
            wabaId,
            phoneNumberId,
            logo,
        });

        await subAdmin.save();

        // Send welcome email
        const transporter = nodemailer.createTransport({
            // Configure your email service here
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });

        const mailOptions = {
  from: process.env.EMAIL_USER,
  to: email,
  subject: `🎉 Welcome to WA Daddy – You're Officially Onboard!`,
  html: `
    <div style="font-family: Arial, sans-serif; color: #333; text-align: center; background-color: #f9f9f9; padding: 40px;">
      <div style="display: inline-block; max-width: 600px; width: 100%; background-color: #ffffff; border-radius: 10px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); overflow: hidden; text-align: left;">
        
        <!-- Logo -->
        <div style="text-align: center; padding: 30px 20px 10px;">
          <img src="https://res.cloudinary.com/dwcjptdhj/image/upload/v1753517288/b2b/dw4yp6se2h1gwyayf4rc.png" alt="Wa-Daddy" width="170px" style="display: block; margin: 0 auto;">
        </div>

        <!-- Header -->
        <div style="background-color: transparent; color: #333333; padding: 15px 30px; text-align: center;">
          <h2 style="margin: 0; font-size: 20px;">🎉 Welcome to WA Daddy!</h2>
        </div>

        <!-- Email Content -->
        <div style="padding: 30px;">
          <p>We’re excited to have you on board. 🚀</p>
          <p>You now have access to our powerful messaging platform.</p>

          <!-- Credentials Box -->
          <div style="background-color: #f5f5f5; padding: 15px 20px; margin: 25px 0; border-radius: 5px;">
            <p><strong>🔗 Login URL:</strong> <a href="https://www.wa-daddy.com" style="color: #2196F3;">www.wa-daddy.com</a></p>
            <p><strong>📧 Email:</strong> ${email}</p>
            <p><strong>🔐 Temporary Password:</strong> ${password}</p>
            <p><strong>👉 Please change your password</strong> after your first login for security.</p>
          </div>

          <p>Need help? Reach out to us anytime at 📩 <a href="mailto:info@smartxcrm.com" style="color: #2196F3;">info@smartxcrm.com</a></p>

          <p style="margin-top: 30px;">
            We’re thrilled to support your success!<br/>
            – <strong>Team WA Daddy</strong>
          </p>
        </div>
      </div>
    </div>
  `
};

        await transporter.sendMail(mailOptions);

        return {
            success: true,
            message: "REGISTERED SUCCESSFULLY",
            user: subAdmin,
            status: 201,
        };
    } catch (error) {
        console.error('Error while registering subadmin:', error);
        return {
            success: false,
            message: "INTERNAL SERVER ERROR",
            error: error.message,
            status: 500,
        };
    }
};

exports.loginSubAdmin = async (email, password) => {
    try {
        const subAdmin = await authModel.findOne({ email });
        if (!subAdmin) {
            return {
                success: false,
                message: "INVALID EMAIL OR PASSWORD!",
                status: 401,
            };
        }

        const isMatch = await subAdmin.comparePassword(password);
        if (!isMatch) {
            return {
                success: false,
                message: "INVALID EMAIL OR PASSWORD!",
                status: 401,
            };
        }

        subAdmin.generateToken();
        await subAdmin.save();

        return {
            success: true,
            message: "LOGIN SUCCESSFUL",
            user: subAdmin,
            token: subAdmin.token,
            status: 200,
        };
    } catch (error) {
        console.error('Error while login subadmin:', error);
        return {
            success: false,
            message: "INTERNAL SERVER ERROR",
            error: error.message,
            status: 500,
        };
    }
};

exports.deleteSubAdmin = async (id) => {
    try {
        const existingUser = await authModel.findByIdAndDelete(id);

        if (!existingUser) {
            return {
                success: false,
                message: "SUB ADMIN NOT FOUND",
                status: 404
            };
        }
        const existingBranch = await branchModel.deleteMany({ admin_id: id });
        const contacts = await contactModel.deleteMany({ admin_id: id });
        const groups = await groupModel.deleteMany({ admin_id: id });
        const campaigns = await campaignModel.deleteMany({ admin_id: id });
        const campaignLogs = await campaignLogModel.deleteMany({ admin_id: id });
        const extraAdmins = await authModel.deleteMany({ type: 'Admin2', main_admin_id: id });
        return {
            success: true,
            message: "SUB ADMIN DELETED SUCCESSFULLY",
            status: 200,
            data: existingUser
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

exports.updateSubAdmin = async (id, name, email, phoneNumber, type, planId, startDate, endDate, password, whatsapp_token,facebookAppId,registeredNumber,wabaId,phoneNumberId, isActive, logo, user) => {
    try {
        let super_admin_id;
        let admin_created_by;
        if (user.type === 'SuperAdmin') {
            super_admin_id = user._id;
            admin_created_by = user._id;
        } else if (user.type === 'SuperAdmin2') {
            super_admin_id = user.master_admin_id;
            admin_created_by = user._id;
        }

        const subAdmin = await authModel.findById(id);
        if (!subAdmin) {
            return {
                success: false,
                message: "SUBADMIN NOT FOUND",
                status: 404,
            };
        }

        if (subAdmin.super_admin_id.toString() !== super_admin_id.toString()) {
            return {
                success: false,
                message: "Unauthorized to update this subadmin",
                status: 403,
            };
        }

        if (name) subAdmin.name = name;
        if (email) subAdmin.email = email;
        if (phoneNumber) subAdmin.phoneNumber = phoneNumber;
        if (type) subAdmin.type = type;
        if (planId) {
            subAdmin.planId = planId;
            subAdmin.isActive = true;
        }
        if (startDate) subAdmin.startDate = startDate;
        if (endDate) subAdmin.endDate = endDate;
        if (password) {
            subAdmin.password = password;
        }
        if (whatsapp_token) {
            subAdmin.whatsapp_token = whatsapp_token;
        }
        if (facebookAppId) {
            subAdmin.facebookAppId = facebookAppId;
        }
        if (registeredNumber) {
            subAdmin.registeredNumber = registeredNumber;
        }
        if (wabaId) {
            subAdmin.wabaId = wabaId;
        }
        if (phoneNumberId) {
            subAdmin.phoneNumberId = phoneNumberId;
        }
        if (typeof isActive !== 'undefined') {
            subAdmin.isActive = isActive;
        }
        if (logo) {
            subAdmin.logo = logo;
        }
        subAdmin.admin_created_by = admin_created_by;
        await subAdmin.save();

        return {
            success: true,
            message: "SUBADMIN UPDATED SUCCESSFULLY",
            user: subAdmin,
            status: 200,
        };
    } catch (error) {
        console.error('Error while updating subadmin:', error);
        return {
            success: false,
            message: "INTERNAL SERVER ERROR",
            error: error.message,
            status: 500,
        };
    }
};

// Extra Admin API
// ============= Add Extra Admin (BY ADMIN) ================
exports.addExtraAdmin = async (name, email, phoneNumber, password, user) => {
    try {
        const existingUser = await authModel.findOne({ email });
        if (existingUser) {
            return {
                success: false,
                message: "EMAIL ALREADY REGISTERED!",
                status: 409,
            };
        }
        const mainAdminData = await authModel.findById(user._id);
        if (!mainAdminData) {
            return {
                success: false,
                message: "MAIN ADMIN NOT FOUND",
                status: 404,
            };
        }
        const extraAdmin = new authModel({
            name,
            email,
            phoneNumber,
            password,
            type: 'Admin2',
            main_admin_id: mainAdminData._id,
            super_admin_id: mainAdminData.super_admin_id,
        })
        await extraAdmin.save();
        return {
            success: true,
            message: "EXTRA ADMIN ADDED SUCCESSFULLY",
            user: extraAdmin,
            status: 201,
        };
    } catch (error) {
        console.error('Error while adding extra admin:', error);
        return {
            success: false,
            message: "INTERNAL SERVER ERROR",
            error: error.message,
            status: 500,
        };
    }
}

exports.updateExtraAdmin = async (id, name, email, phoneNumber, password, user) => {
    try {
        const extraAdmin = await authModel.findById(id);
        if (!extraAdmin) {
            return {
                success: false,
                message: "EXTRA ADMIN NOT FOUND",
                status: 404,
            };
        }
        if (extraAdmin.main_admin_id.toString() !== user._id.toString()) {
            return {
                success: false,
                message: "Unauthorized to update this extra admin",
                status: 403,
            };
        }
        if (name) extraAdmin.name = name;
        if (email) extraAdmin.email = email;
        if (phoneNumber) extraAdmin.phoneNumber = phoneNumber;
        if (password) extraAdmin.password = password;
        await extraAdmin.save();
        return {
            success: true,
            message: "EXTRA ADMIN UPDATED SUCCESSFULLY",
            user: extraAdmin,
            status: 200,
        };
    } catch (error) {
        console.error('Error while updating extra admin:', error);
        return {
            success: false,
            message: "INTERNAL SERVER ERROR",
            error: error.message,
            status: 500,
        };
    }
}

exports.deleteExtraAdmin = async (id, user) => {
    try {
        const extraAdmin = await authModel.findById(id);
        if (!extraAdmin) {
            return {
                success: false,
                message: "EXTRA ADMIN NOT FOUND",
                status: 404,
            };
        }
        if (extraAdmin.main_admin_id.toString() !== user._id.toString()) {
            return {
                success: false,
                message: "Unauthorized to delete this extra admin",
                status: 403,
            };
        }
        await extraAdmin.deleteOne();
        return {
            success: true,
            message: "EXTRA ADMIN DELETED SUCCESSFULLY",
            status: 200,
        }
    } catch (error) {
        console.error('Error while deleting extra admin:', error);
        return {
            success: false,
            message: "INTERNAL SERVER ERROR",
            error: error.message,
            status: 500,
        };
    }
}

exports.getExtraAdmin = async (id, user) => {
    try {
        const extraAdmin = await authModel.findById(id);
        if (!extraAdmin) {
            return {
                success: false,
                message: "EXTRA ADMIN NOT FOUND",
                status: 404,
            };
        }
        if (extraAdmin.main_admin_id.toString() !== user._id.toString()) {
            return {
                success: false,
                message: "Unauthorized to get this extra admin",
                status: 403,
            }
        }
        return {
            success: true,
            message: "EXTRA ADMIN FOUND",
            user: extraAdmin,
            status: 200,
        }
    } catch (error) {
        console.error('Error while getting extra admin:', error);
        return {
            success: false,
            message: "INTERNAL SERVER ERROR",
            error: error.message,
            status: 500,
        }
    }
}

exports.getAllExtraAdmin = async (user) => {
    try {
        const extraAdmin = await authModel.find({ main_admin_id: user._id });
        if (!extraAdmin) {
            return {
                success: false,
                message: "EXTRA ADMIN NOT FOUND",
                status: 404,
            };
        }
        return {
            success: true,
            message: "EXTRA ADMIN FOUND",
            user: extraAdmin,
            status: 200,
        }
    } catch (error) {
        console.error('Error while getting extra admin:', error);
        return {
            success: false,
            message: "INTERNAL SERVER ERROR",
            error: error.message,
            status: 500,
        }
    }
}
let newPasswordStore = {}; // Temporary store for new passwords (you can replace this with Redis)

exports.requestPasswordChange = async (user, oldPassword, newPassword) => {
    const account = await authModel.findById(user._id);
    if (!account) return { success: false, message: "User not found", status: 404 };

    const isMatch = await account.comparePassword(oldPassword);
    if (!isMatch) return { success: false, message: "Incorrect old password", status: 401 };

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    account.otp = otp;
    await account.save();

    newPasswordStore[user._id] = newPassword; // Temporary store
    const to = account.email;
    const subject = "OTP for Password Change";
    const html = `
    <div style="font-family: Arial, sans-serif; color: #333; text-align: center; background-color: #f9f9f9; padding: 40px;">
      <div style="display: inline-block; max-width: 600px; width: 100%; background-color: #ffffff; border-radius: 10px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); overflow: hidden; text-align: left;">
        <div style="text-align: center; padding: 30px 20px 10px;">
          <img src="https://res.cloudinary.com/duhfrdo3t/image/upload/v1747972083/admin_logos/guvmyomfc1ph3kedypp2.png" alt="Wa-Daddy" width="170px" style="display: block; margin: 0 auto;">
        </div>

        <div style="background-color: transparent; color: #333333; padding: 15px 30px; text-align: center;">
          <h2 style="margin: 0; font-size: 20px;">Password Change Request</h2>
        </div>

        <div style="padding: 30px;">
          <h3 style="margin-top: 0;">Dear ${account.name || 'User'},</h3>
          <p>We received a request to change your <strong>Wa-Daddy</strong> password.</p>
          <p>Please use the OTP below to confirm your request:</p>

          <div style="background-color: #f5f5f5; padding: 20px; margin: 25px 0; border-radius: 5px; text-align: center;">
            <p style="font-size: 24px; font-weight: bold; color: #2196F3; letter-spacing: 2px;">${otp}</p>
          </div>

          <p style="color: #333333;">⚠️ This OTP is valid for one-time use only. Do not share it with anyone.</p>

          <p>If you did not request this change, please contact us immediately at <a href="mailto:Support@smartxcrm.com" style="color: #2196F3;">Support@smartxcrm.com</a>.</p>

          <p style="margin-top: 30px;">Best regards,<br/><strong>The MIZO Team</strong></p>
        </div>
      </div>
    </div>
    `;


    await sendEmail(to, subject, html);

    return { success: true, message: "OTP sent to your email", status: 200 };
};

exports.verifyOtpAndChangePassword = async (user, enteredOtp) => {
    const account = await authModel.findById(user._id);
    if (!account) return { success: false, message: "User not found", status: 404 };

    if (account.otp !== enteredOtp) {
        return { success: false, message: "Invalid OTP", status: 400 };
    }

    const newPassword = newPasswordStore[user._id];
    if (!newPassword) {
        return { success: false, message: "No pending password change request", status: 400 };
    }

    account.password = newPassword;
    account.otp = null;
    await account.save();

    delete newPasswordStore[user._id];

    return { success: true, message: "Password changed successfully", status: 200 };
};