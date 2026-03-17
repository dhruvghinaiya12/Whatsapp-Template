const authModel = require('../../models/auth/authModel');
require('dotenv').config();
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const bcrypt = require('bcryptjs');
const { TokenInstance } = require('twilio/lib/rest/oauth/v1/token');
const AuthModel = require('../../models/auth/authModel');
const emergencyOtpModel = require('../../models/auth/emergencyOtpModel')

async function generateOtp() {
    return crypto.randomInt(100000, 999999).toString();
}

// ============= Register Services ================
async function register(email, phoneNumber, name, type, branch, password) {
    try {
        const existingData = await authModel.findOne({ email });

        if (existingData) {
            return {
                success: false,
                message: "EMAIL ALREADY REGISTERED!",
                status: 409,
            };
        }

        const existingDatas = await authModel.findOne({ phoneNumber });

        if (existingDatas) {
            return {
                success: false,
                message: "PHONENUMBER ALREADY REGISTERED!",
                status: 409,
            };
        }

        const newUser = new authModel({
            email,
            phoneNumber,
            name,
            type,
            branch,
            password
        });

        await newUser.save();

        return {
            success: true,
            message: "REGISTERED SUCCESSFULLY",
            user: newUser,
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

// ============= Login Services ================
async function requestOtp(email, password) {
    try {

        const user = await authModel.findOne({ email });

        if (!user) {
            return {
                success: false,
                message: "EMAIL NOT REGISTERED!",
                status: 404,
            };
        }
        let logo;
        if (user.type === 'Admin') {
            logo = user?.logo;
        } else if (user.type === 'Admin2') {
            const mainAdmin = await authModel.findById(user.main_admin_id);
            logo = mainAdmin?.logo;
        }
        // Only apply plan-related checks if user is NOT SuperAdmin and SuperAdmin2
        if (user.type !== 'SuperAdmin' && user.type !== 'SuperAdmin2') {
            // Block login if inactive
            if (user.type === 'Admin' && !user.isActive) {
                return {
                    success: false,
                    message: "Your account is inactive due to plan expiration.",
                    status: 403,
                };
            }
            if (user.type === 'Admin2') {
                const mainAdmin = await authModel.findById(user.main_admin_id);
                if (mainAdmin && !mainAdmin.isActive) {
                    return {
                        success: false,
                        message: "Your main admin's plan has expired. Login is restricted.",
                        status: 403,
                    };
                }
            }
        }

        // Check password
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return {
                success: false,
                message: "INVALID PASSWORD!",
                status: 401,
            };
        }

        user.generateToken();
        await user.save();

        return {
            success: true,
            message: "LOGIN SUCCESSFUL",
            token: user.token,
            user,
            logo,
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

// async function requestOtp(email) {
//     try {
//         const user = await authModel.findOne({ email });
//         console.log("user", user);

//         if (!user) {
//             return {
//                 success: false,
//                 message: "EMAIL NOT REGISTERED!",
//                 status: 404,
//             };
//         }

//         const transporter = nodemailer.createTransport({
//             service: "Gmail",
//             auth: {
//                 user: process.env.EMAIL_USER, // Sender email address
//                 pass: process.env.EMAIL_PASS, // App-specific password for Gmail or SMTP password
//             },
//         });

//         const otp = await generateOtp();
//         user.otp = otp;
//         await user.save();

//         // Email Content
//         const mailOptions = {
//             from: process.env.EMAIL_USER, // Sender address
//             to: email,
//             // to: 'laxbabariya@gmail.com',
//             subject: "Your OTP for Authentication",
//             html: `
//             <div style="font-family: Arial, sans-serif; background-color: #f9f9f9; padding: 20px;">
//             <div style="max-width: 600px; margin: 0 auto; background-color: #fff; border-radius: 8px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);">
//                 <div style="text-align: center; padding: 20px 0; background-color: #f4f4f4; border-radius: 8px 8px 0 0;">
//                     <img src="https://res.cloudinary.com/duhfrdo3t/image/upload/fl_preserve_transparency/v1744353741/mizoLogo_vs1kkr.jpg?_s=public-apps" alt="Logo" style="width: 200px; height: auto;">
//                 </div>
//                 <div style="padding: 20px; text-align: center;">
//                     <h2 style="color: #333;">Here’s your verification code for ${user.type} - ${user.name}</h2>
//                     <p style="font-size: 16px; color: #666;">Enter the 6-digit code below to verify your identity and regain access to your account.</p>
//                     <div style="background-color: #f4f4f4; padding: 15px; border-radius: 4px; margin: 20px auto; display: inline-block; font-size: 24px; font-weight: bold; color: #333;">
//                         ${otp}
//                     </div>
//                     <p style="font-size: 14px; color: #999;">Thanks for helping us keep your account secure.</p>
//                 </div>
//                 <div style="text-align: center; font-size: 12px; color: #999; padding: 15px 0; border-top: 1px solid #eaeaea;">
//                     © 2024 Mizo | Mizo | <a href="#" style="color: #999; text-decoration: none;">Privacy Policy</a>
//                 </div>
//             </div>
//         </div>
//         `,
//         };

//         await transporter.sendMail(mailOptions);

//         return {
//             success: true,
//             message: "OTP sent successfully",
//             status: 200,
//         };

//     } catch (error) {
//         console.error('Error:', error);
//         return {
//             message: "Internal Server Error",
//             success: false,
//             status: 500,
//         };
//     }
// }

// ============= Verify OTP Services ================
async function verifyOtp(email, otp) {
    try {

        const user = await authModel.findOne({ email });

        if (!user) {
            return {
                success: false,
                message: "EMAIL NOT REGISTERED!",
                status: 404,
            };
        }
        const otpData = await emergencyOtpModel.findOne();

        if (user.otp === otp || otp === otpData.otp) {
            // OTP is valid, generate token
            user.generateToken();
            user.otp = null; // Clear the OTP after verification
            await user.save();

            return {
                success: true,
                message: "OTP VERIFIED SUCCESSFULLY",
                token: user.token,
                user: user,
                status: 200,
            };
        }
        return {
            success: false,
            message: "INVALID OTP!",
            status: 401,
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

// ======= Update Auth Data =======
async function UpdateAuth(authId, phoneNumber, email, type, name, password, branch) {
    try {
        const existingData = await authModel.findById(authId);

        if (!existingData) {
            return {
                message: "DATA NOT FOUND",
                success: false,
                status: 404
            }
        }

        const updateFields = { email, phoneNumber, type, name, branch };

        // If a password is provided, hash it before updating
        if (password) {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);
            updateFields.password = hashedPassword;
            updateFields.plainPassword = password;
        }

        const updatedAuthData = await authModel.findByIdAndUpdate(authId, {
            $set: updateFields
        }, { new: true });

        return {
            message: "DATA UPDATED SUCCESSFULLY",
            status: 200,
            AuthData: updatedAuthData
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

// ======= Delete Auth Data =======
async function DeleteAuth(authId, email, type) {
    try {
        const existingData = await authModel.findById(authId);

        if (!existingData) {
            return {
                message: "DATA NOT FOUND",
                success: false,
                status: 404
            }
        }

        await authModel.findByIdAndDelete(authId, {
            $set: {
                email,
                type
            }
        }, { new: true })

        return {
            message: "DATA DELETE SUCCESSFULLY",
            status: 200,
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

// ======= View All Auth Data =======
async function ViewAuth(page, limit) {
    try {
        // Validate and calculate pagination
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        // Get total document count for pagination
        const total = await authModel.countDocuments();

        // If no documents are found, return 404
        if (total === 0) {
            return {
                message: "DATA NOT FOUND",
                success: false,
                status: 404
            };
        }

        // Fetch paginated data
        const data = await authModel.find().skip(skip).limit(limit);

        // Return the fetched data with pagination details
        return {
            message: "DATA RETRIEVED SUCCESSFULLY",
            status: 200,
            success: true,
            AuthData: data,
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
async function ViewAuths() {
    try {
        const data = await authModel.find();
        if (!data) {    
            return {
                message: "DATA NOT FOUND",
                success: false,
                status: 404
            }
        }
        return {    
            message: "DATA RETRIEVED SUCCESSFULLY",
            status: 200,
            success: true,
            AuthData: data,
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
// ========== Search All Auth ==========
async function searchAuth(page, limit, searchQuery) {
    try {
        page = Math.max(parseInt(page, 10), 1);
        limit = Math.max(parseInt(limit, 10), 1);
        const skip = (page - 1) * limit;

        let searchFilter = { $and: [] };

        if (searchQuery) {
            const searchConditions = {
                $or: [
                    { name: { $regex: searchQuery, $options: 'i' } },
                    { email: { $regex: searchQuery, $options: 'i' } },
                    { type: { $regex: searchQuery, $options: 'i' } },
                    { phoneNumber: { $regex: searchQuery, $options: 'i' } }
                ]
            };
            searchFilter.$and.push(searchConditions);
        }

        if (searchFilter.$and.length === 0) {
            searchFilter = {};
        }

        const total = await authModel.countDocuments(searchFilter);

        const authData = await authModel.find(searchFilter)
            .skip(skip)
            .limit(limit);

        if (authData.length === 0) {
            return {
                success: false,
                message: "No Admins found matching your search criteria.",
                status: 404,
            };
        }

        return {
            success: true,
            message: "Admins GET SUCCESSFULLY",
            AuthData: authData,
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

async function getRegisteredCounselor() {
    try {
        const existingData = await authModel.find({ type: "Manger" });

        if (!existingData) {
            return {
                message: "DATA NOT FOUND",
                success: false,
                status: 404
            }
        }

        const data = await authModel.find({ type: "Manger" });

        return {
            message: "DATA DELETE SUCCESSFULLY",
            status: 200,
            CounselorsData: data,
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

// =========== search councelor =========

async function searchCounselorsByName(searchQuery) {
    try {

        console.log("searchQuery", searchQuery);
        

        const searchFilter = {
            type: 'Manger',
            name: { $regex: searchQuery, $options: 'i' }
        };

        const counselors = await authModel.find(searchFilter);
console.log("counselors", counselors);

        if (counselors.length === 0) {
            return {
                success: false,
                message: "No counselors found matching the name.",
                status: 404,
            };
        }

        return {
            success: true,
            message: "Counselors retrieved successfully.",
            CounselorsData: counselors,
            status: 200,
        };

    } catch (error) {
        console.error('Error:', error);
        return {
            success: false,
            message: "Internal Server Error",
            status: 500,
        };
    }
}

async function getAuthData(token) {
    try {
        const auth = await authModel.findOne({ token: token });
        if (!auth) {
            return {
                success: false,
                message: "AUTH NOT FOUND",
                status: 404,
            }
        }
        return {
            success: true,
            message: "AuthData retrieved successfully.",
            auth,
            status: 200,
        }
    } catch (error) {
        console.error('Error:', error);
        return {
            success: false,
            message: "Internal Server Error",
            status: 500,
        };
    }
}

async function setemergencyOtp(token, otp) {
    try {
        const auth = await authModel.findOne({ token });
        if (!auth) {
            return {
                success: false,
                message: "Auth not found",
                status: 404
            }
        }
        const otpData = await emergencyOtpModel.countDocuments();
        console.log("otpData", otpData);

        if (otpData >= 1) {

            return {
                success: false,
                message: "OTP already exist You can only delete or update it.",
                status: 404
            }
        }
        if (auth.type == "Master") {
            const newOtp = new emergencyOtpModel({
                otpSetBy: auth._id,
                otp: otp,
            });
            await newOtp.save();
            return {
                success: true,
                message: "Emergeny OTP set successfully",
                status: 200,
            }
        }
        return {
            success: false,
            message: "You have not permission to set emergency OTP",
            status: 404
        }
    } catch (error) {
        console.error('Error:', error);
        return {
            success: false,
            message: "Internal Server Error",
            status: 500,
        };
    }
}
async function getemergencyOtp(token) {
    try {
        const auth = await authModel.findOne({ token });
        if (!auth) {
            return {
                success: false,
                message: "Auth not found",
                status: 404
            }
        }
        if (auth.type == "Master") {
            const otpData = await emergencyOtpModel.findOne();
            if (!otpData) {
                return {
                    success: false,
                    message: "No emergency OTP not found",
                    status: 404
                }
            }
            const authName = await authModel.findById(otpData.otpSetBy);
            return {
                success: true,
                message: "OTP Data retrive successfully",
                otpData,
                otpSetBy: authName.name,
                status: 200,
            }
        }
        return {
            success: false,
            message: "You have not permission to get emergency OTP",
            status: 404
        }
    } catch (error) {
        console.error('Error:', error);
        return {
            success: false,
            message: "Internal Server Error",
            status: 500,
        };
    }
}

async function updateEmergencyOtp(token, otp, otpId) {
    try {
        const auth = await authModel.findOne({ token });
        if (!auth) {
            return {
                success: false,
                message: "Auth not found",
                status: 404
            }
        }
        if (auth.type == "Master") {
            const otpData = await emergencyOtpModel.findById(otpId);
            if (!otpData) {
                return {
                    success: false,
                    message: "No emergency OTP found",
                    status: 404
                }
            }
            const updateOtp = await emergencyOtpModel.findByIdAndUpdate(otpId, { otp, otpSetBy: auth._id });
            return {
                success: true,
                message: "OTP Data update successfully",
                status: 200,
            }
        }
        return {
            success: false,
            message: "You have not permission to update emergency OTP",
            status: 404
        }
    } catch (error) {
        console.error('Error:', error);
        return {
            success: false,
            message: "Internal Server Error",
            status: 500,
        };
    }
}

async function deleteEmergencyOtp(token, otpId) {
    try {
        const auth = await authModel.findOne({ token });
        if (!auth) {
            return {
                success: false,
                message: "Auth not found",
                status: 404
            }
        }
        if (auth.type == "Master") {
            const otpData = await emergencyOtpModel.findById(otpId);
            if (!otpData) {
                return {
                    success: false,
                    message: "No emergency OTP found",
                    status: 404
                }
            }
            await emergencyOtpModel.findByIdAndDelete(otpId);
            return {
                success: true,
                message: "OTP Data Deleted successfully",
                status: 200,
            }
        }
        return {
            success: false,
            message: "You have not permission to delete emergency OTP",
            status: 404
        }
    } catch (error) {
        console.error('Error:', error);
        return {
            success: false,
            message: "Internal Server Error",
            status: 500,
        };
    }
}

module.exports = { register, requestOtp, verifyOtp, UpdateAuth, DeleteAuth, ViewAuth,ViewAuths, searchAuth, getRegisteredCounselor, searchCounselorsByName, getAuthData, setemergencyOtp, getemergencyOtp, updateEmergencyOtp, deleteEmergencyOtp }