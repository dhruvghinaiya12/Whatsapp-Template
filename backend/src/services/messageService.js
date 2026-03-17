// services/messageService.js
const axios = require('axios');
// const config = require('../config/whatsapp');
const { getApiSetup } = require('../config/whatsapp');

const sendTemplateMessage = async ({ to, template }) => {
  const config = await getApiSetup();
  const url = `${config.baseUrl}/${config.apiVersion}/${config.phoneNumberId}/messages`;

  const headers = {
    Authorization: `Bearer ${config.token}`,
    'Content-Type': 'application/json',
  };

  const payload = {
    messaging_product: 'whatsapp',
    to,
    type: 'template',
    template
  };

  try {
    const response = await axios.post(url, payload, { headers });
    return { to, status: 'SENT', messageId: response.data.messages?.[0]?.id };
  } catch (error) {
    console.error('Error sending message to', to, error.response?.data || error.message);
    return { to, status: 'FAILED', error: error.response?.data || error.message };
  }
};

exports.sendBulkTemplateMessages = async ({ recipients, template }) => {
  const results = [];

  for (const to of recipients) {
    const result = await sendTemplateMessage({ to, template });
    results.push(result);
  }

  return results;
};
