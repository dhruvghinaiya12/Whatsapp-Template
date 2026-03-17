const apiSetupModel = require('../models/apiSetupModel');
const authModel = require('../models/auth/authModel');
const axios = require('axios');

async function createApiSetup(facebookAppId, registerdNumber, phoneNumberId, wabaId, permanentToken) {
  try {
    const apiSetup = new apiSetupModel({
      facebookAppId,
      registerdNumber,
      phoneNumberId,
      wabaId,
      permanentToken,
    });
    await apiSetup.save();
    return {
      success: true,
      message: "API SETUP CREATED SUCCESSFULLY",
      data: apiSetup,
      status: 201,
    };
  } catch (error) {
    console.error("Create API Setup Error:", error);
    return {
      success: false,
      message: "Internal Server Error",
      status: 500,
    };
  }
}

async function updateApiSetup(apiId, facebookAppId, registerdNumber, phoneNumberId, wabaId, permanentToken) {
  try {
    const apiSetup = await apiSetupModel.findById(apiId);
    if (!apiSetup) {
      return {
        success: false,
        message: "API Setup not found",
        status: 404,
      };
    }
    apiSetup.facebookAppId = facebookAppId;
    apiSetup.registerdNumber = registerdNumber;
    apiSetup.phoneNumberId = phoneNumberId;
    apiSetup.wabaId = wabaId;
    apiSetup.permanentToken = permanentToken;
    await apiSetup.save();
    return {
      success: true,
      message: "API SETUP UPDATED SUCCESSFULLY",
      data: apiSetup,
      status: 200,
    };
  } catch (error) {
    console.error("Update API Setup Error:", error);
    return {
      success: false,
      message: "Internal Server Error",
      status: 500,
    };
  }
}

async function getApiSetup(user) {
  try {
    let admin_id;
    if(user.type === 'Admin'){
      admin_id = user._id;
    }else if (user.type === 'Admin2'){
      admin_id = user.main_admin_id;
    }
    const apiData = await authModel.findById(admin_id).select('name facebookAppId registeredNumber phoneNumberId wabaId whatsapp_token');
    const apiSetup = apiData;
    if (!apiSetup) {
      return {
        success: false,
        message: "API Setup not found",
        status: 404,
      };
    }
    return {
      success: true,
      message: "API SETUP FOUND SUCCESSFULLY",
      data: apiSetup,
      status: 200,
    };
  } catch (error) {
    console.error("Get API Setup Error:", error);
    return {
      success: false,
      message: "Internal Server Error",
      status: 500,
    };
  }
}

async function getLongLivedToken(appId, appSecret, shortLivedToken) {
  const url = `https://graph.facebook.com/v18.0/oauth/access_token`;

  const params = {
    grant_type: 'fb_exchange_token',
    client_id: appId,
    client_secret: appSecret,
    fb_exchange_token: shortLivedToken,
  };

  try {
    const res = await axios.get(url, { params });
    console.log('Long-Lived Token:', res.data.access_token);
    return res.data.access_token;
  } catch (err) {
    console.error('Error:', err.response?.data || err.message);
    throw err;
  }
}


module.exports = {
  createApiSetup,
  updateApiSetup,
  getApiSetup,
  getLongLivedToken
}