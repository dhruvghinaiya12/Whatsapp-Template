import axios from "axios"
import { BASEURL } from "baseUrl"
import { toast } from "react-toastify"

export const CREATE_API_SETUP = "CREATE_API_SETUP"
export const GET_API_SETUP = "GET_API_SETUP"
export const UPDATE_API_SETUP = "UPDATE_API_SETUP"
export const POST_LONG_LIVED_TOKEN = "POST_LONG_LIVED_TOKEN";

const createApiSetupAction = (payload) => ({ type: CREATE_API_SETUP, payload: payload })
const getApiSetupAction = (payload) => ({ type: GET_API_SETUP, payload: payload })
const updateApiSetupAction = (payload) => ({ type: UPDATE_API_SETUP, payload: payload })
const postLongLivedTokenAction = (payload) => ({
    type: POST_LONG_LIVED_TOKEN,
    payload,
});

export const createApiSetup = (payload) => {
    return async (dispatch) => {
        try {
            await axios.post(`${BASEURL}/api-setup/create`, payload).then(res => {
                dispatch(createApiSetupAction(res?.data))
                toast.success(res?.data?.message)
            }).catch(error => {
                console.log("Error", error)
                dispatch(createApiSetupAction(error?.message))
            })
        } catch (error) {
            toast.error(error?.response?.data?.message);
            console.log('Error', error)
        }
    }
}

export const getApiSetup = () => {
    return async (dispatch) => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`${BASEURL}/api-setup/`,{
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });
            dispatch(getApiSetupAction(res.data));
            console.log(res.data)
        } catch (error) {
            console.error("Error", error);
            toast.error(error?.response?.data?.message || "Failed to fetch API setup.");
            dispatch(getApiSetupAction(error?.message));
        }
    };
};

export const updateApiSetup = (id, payload) => {
    return async (dispatch) => {
        try {
            await axios.put(`${BASEURL}/api-setup/update/${id}`, payload).then(res => {
             
                
                dispatch(updateApiSetupAction(res?.data))
                // console.log(res.data);
                toast.success(res?.data?.message);
            }).catch(error => {
                console.log("Error", error)
                dispatch(updateApiSetupAction(error?.message))
            })
        } catch (error) {
            toast.error(error?.response?.data?.message);
            console.log('Error', error)
        }
    }
}

export const postLongLivedToken = (payload) => {
  return async (dispatch) => {
    try {
      const res = await axios.post(`${BASEURL}/api-setup/long-lived-token`, payload);
      dispatch(postLongLivedTokenAction(res.data));
      toast.success(res?.data?.message);
    } catch (error) {
      console.error("Post Token Error:", error);
      dispatch(postLongLivedTokenAction(error.message));
      toast.error(error?.response?.data?.message || "Failed to generate token");
    }
  };
};