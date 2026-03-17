const apiSetupServices = require('../services/apiSetupServices')

exports.createApiSetup = async (req, res) => {
  try {
    const { facebookAppId, registerdNumber, phoneNumberId, wabaId, permanentToken } = req.body;
    const result = await apiSetupServices.createApiSetup(facebookAppId, registerdNumber, phoneNumberId, wabaId, permanentToken);
    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error", success: false });
  }
}

exports.updateApiSetup = async (req, res) => {
  try {
    const apiId = req.params.id;
    const {facebookAppId, registerdNumber, phoneNumberId, wabaId, permanentToken } = req.body;
    const result = await apiSetupServices.updateApiSetup(apiId,facebookAppId, registerdNumber, phoneNumberId, wabaId, permanentToken);
    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error", success: false });
  }
}

exports.getApiSetup = async (req, res) => {
  try {
    const user = req.user;
    const result = await apiSetupServices.getApiSetup(user);
    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error", success: false });
  }
}

exports.getLongLivedToken = async (req, res) => {
  try {
    const { facebookAppId, facebookAppSecret, shortLivedToken } = req.body;
    const longLivedToken = await apiSetupServices.getLongLivedToken(facebookAppId, facebookAppSecret, shortLivedToken);
    return res.status(200).json({ longLivedToken });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error", success: false });
  }
}
