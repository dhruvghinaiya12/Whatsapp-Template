const express = require('express');
const router = express.Router();
const authController = require('../../controllers/Auth/authController');

router.post('/register', authController.register);

router.post('/login', authController.requestOtp);

router.post('/verify-otp', authController.verifyOtp);

router.put('/UpdateAuth', authController.UpdateAuth);

router.delete('/DeleteAuth/:id', authController.DeleteAuth);

router.get('/ViewAuth', authController.ViewAuth); 

router.get('/ViewAuths', authController.ViewAuths); 

router.get('/searchAuth', authController.searchAuth);

router.get('/getRegisteredCounselor', authController.getRegisteredCounselor);

router.get('/searchCounselorsByName', authController.searchCounselorsByName);

router.get('/getAuthData', authController.getAuthData);

// emergency otp routes

router.post('/setOtp', authController.setemergencyOtp);

router.get('/getOtp',authController.getemergencyOtp);

router.post('/updateOtp/:otpId',authController.updateEmergencyOtp);

router.delete('/deleteOtp/:otpId',authController.deleteEmergencyOtp);


module.exports = router;
