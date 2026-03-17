import axios from "axios";
import { BASEURL } from "../../baseUrl";
import { toast } from "react-toastify";

export const LOGIN_ADMIN = 'LOGIN_ADMIN';
export const LOGIN_SUCCESS = 'LOGIN_SUCCESS';
export const LOGOUT_SUCCESS = 'LOGOUT_SUCCESS';
export const SEND_OTP = 'SEND_OTP';
export const MASTER_DASHBOARD = 'MASTER_DASHBOARD';
export const GET_USER_DATA = 'GET_USER_DATA';

const adminLoginAction = (payload) => ({ type: LOGIN_ADMIN, payload: payload });
const loginAction = (payload) => ({ type: LOGIN_SUCCESS });
const logoutAction = (payload) => ({ type: LOGOUT_SUCCESS });
const sendOtpAction = (payload) => ({ type: SEND_OTP, payload: payload });
const masterDashboardAction = (payload) => ({ type: MASTER_DASHBOARD, payload: payload });
const getUserDataAction = (payload) => ({ type: GET_USER_DATA, payload: payload });

export const adminLogin = (payload) => {
    return async (dispatch) => {
        try {
            const res = await axios.post(`${BASEURL}/auth/login`, payload);

            localStorage.setItem('isAuthenticated', 'true');
            localStorage.setItem('lastLoginTime', Date.now().toString());
            localStorage.setItem('type', res?.data?.user?.type);
            localStorage.setItem('token', res?.data?.user?.token);
            localStorage.setItem('logo', res?.data?.logo);
            localStorage.setItem('name', res?.data?.user?.name);
            localStorage.setItem('email', res?.data?.user?.email);
            localStorage.setItem('id', res?.data?.user?.type === 'Admin2' ? res?.data?.user?.main_admin_id : res?.data?.user?._id);

            // localStorage.setItem('', res?.data?.user?.phoneNumber);


            dispatch(adminLoginAction(res));

            return res; // 👈 return the response so .then(res) gets it
        } catch (error) {
            const errResponse = error?.response;
            dispatch(adminLoginAction(errResponse));
            return errResponse; // 👈 return error for .then(res) or .catch()
        }
    };
};

export const loginSuccess = () => {
    return {
        type: 'LOGIN_SUCCESS',
    };
}

export const logoutSuccess = () => {
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('token');
    localStorage.removeItem('type');
    localStorage.removeItem('logo');
    localStorage.removeItem('name');
    localStorage.removeItem('email');
    localStorage.removeItem('id');
    return {
        type: 'LOGOUT_SUCCESS',
    };
}

export const sendOtp = (payload) => {
    return async (dispatch) => {
        try {
            await axios.post(`${BASEURL}/auth/verify-otp`, payload).then(((res) => {
                localStorage.setItem('isAuthenticated', 'true');
                localStorage.setItem('lastLoginTime', Date.now().toString());
                localStorage.setItem('type', res?.data?.user?.type)
                localStorage.setItem('token', res?.data?.user?.token)
                toast.success('Login successfully')
                dispatch(sendOtpAction(res));
                dispatch(loginAction());
            })).catch((error) => {
                console.log("Error", error);
                toast.error('Something went wrong')
                dispatch(sendOtpAction(error?.response));
            });
        } catch (error) {
            toast.error(error?.response)
            console.log('Error login user:', error);
        }
    }
}

export const masterDashboard = () => {
    return async (dispatch) => {
        try {
            const token = localStorage.getItem("token");
            await axios.get(`${BASEURL}/master/DashboardCount`, {
                headers: { Authorization: `Bearer ${token}` },
            }).then(((res) => {
                dispatch(masterDashboardAction(res));
            })).catch((error) => {
                console.log("Error", error);
                toast.error(error?.response?.data?.message)
                dispatch(masterDashboardAction(error?.response));
            });
        } catch (error) {
            toast.error(error?.response)
            console.log('Error login user:', error);
        }
    }
}


export const getUserData = () => {
    return async (dispatch) => {
        try {
            const token = localStorage.getItem('token')
            await axios.get(`${BASEURL}/auth/getAuthData`, {
                headers: {
                    authorization: `Bearer ${token}`
                }
            }).then(((res) => {
                dispatch(getUserDataAction(res));
            })).catch((error) => {
                console.log("Error", error);
                dispatch(getUserDataAction(error?.response));
            });
        } catch (error) {
            toast.error(error?.response)
            console.log('Error login user:', error);
        }
    }
}
