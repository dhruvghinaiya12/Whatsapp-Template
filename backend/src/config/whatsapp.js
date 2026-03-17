const apiSetupModel = require('../models/apiSetupModel')
const authModel = require('../models/auth/authModel')

const getApiSetup = async (user) => {
  let admin_id;
  if(user?.type == "Admin"){
    admin_id = user?._id;
  }else if (user?.type == "Admin2"){
    admin_id = user?.main_admin_id;
  }
  const authData = await authModel.findById(admin_id); // optionally use `.lean()`
  // if (!authData) throw new Error('WhatsApp API setup not found in the database.');
  return {
    phoneNumberId: authData?.phoneNumberId,
    wabaId: authData?.wabaId,
    token: authData?.whatsapp_token,
    baseUrl: 'https://graph.facebook.com',
    apiVersion: 'v19.0',
    registeredNumber: authData?.registeredNumber,
  };
};

module.exports = {
  getApiSetup
};
