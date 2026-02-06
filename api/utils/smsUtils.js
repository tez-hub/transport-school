
const axios = require('axios');

const sendSms = async (phoneNumber, message) => {
  const url = "https://sms.textsms.co.ke/api/services/sendsms/";

  const headers = {
    'Content-Type': 'application/json'
  };

  const data = {
    count: 1,
    apikey: 'b8412b970fa726d5344d5d6c6ae5e4f0',
    partnerID: '9159',
    shortcode: 'TextSMS',
    mobile: phoneNumber,
    message: message
  };

  try {
    // Use axios to send POST request
    const response = await axios.post(url, data, { headers });

    if (response.status === 200) {
      console.log("SMS sent successfully.");
      return true;
    } else {
      console.error(`SMS sending failed with status code ${response.status}: ${response.data}`);
      return false;
    }
  } catch (error) {
    console.error(`Error sending SMS: ${error.message}`);
    return false;
  }
};

module.exports = sendSms;





// const express = require('express');
// const sendSms = require('./smsUtils');
// const app = express();

// app.use(express.json());

// app.post('/contact', async (req, res) => {
//   const { name, phone, subject, messageContent } = req.body;

//   const phoneNumber = "0711145429"; // Replace with admin number or phone parameter
//   const message = `Name: ${name}\nPhone Number: ${phone}\nSubject: ${subject}\nMessage: ${messageContent}`;

//   // Send SMS
//   const smsSent = await sendSms(phoneNumber, message);

//   if (smsSent) {
//     return res.status(200).send('SMS sent successfully');
//   } else {
//     return res.status(500).send('Failed to send SMS');
//   }
// });

// const PORT = process.env.PORT || 3000;
// app.listen(PORT, () => {
//   console.log(`Server is running on port ${PORT}`);
// });
