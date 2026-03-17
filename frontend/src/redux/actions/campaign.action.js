import axios from "axios";
import { BASEURL } from "baseUrl";
import { toast } from "react-toastify";

export const ADD_CAMPAIGN = 'ADD_CAMPAIGN';
export const GET_CAMPAIGN='GET_CAMPAIGN';
const getAllCampign = (payload) => ({ type: GET_CAMPAIGN, payload: payload });
const createcampaignAction = (payload) => ({ type: ADD_CAMPAIGN, payload: payload });

export const CreateCampiagn = (payload) => {
    return async (dispatch) => {
        try {
            const token = localStorage.getItem('token');
            toast.success("campaign created successfully!"); 
            await axios.post(`${BASEURL}/campaigns/send-campaign`, payload, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                }
            }).then(res => {
                dispatch(createcampaignAction(res?.data));
            }).catch(error => {
                console.log("Error", error);
                dispatch(createcampaignAction(error?.response))
            });
        } catch (error) {
            toast.error(error?.response?.data?.message);
            console.log('Error:', error);
        }
    }
}


export const getCampaign = () => {
    return async (dispatch) => {
        try {
            const token = localStorage.getItem('token');
            await axios.get(`${BASEURL}/campaigns/allCampaigns`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                }
            }).then(res => {
                dispatch(getAllCampign(res?.data));
            }).catch(error => {
                console.log("Error", error);
                dispatch(getAllCampign(error?.response));
            })
        } catch (error) {
            toast.error(error?.response?.data?.message);
            console.log('Error:', error);
        }
    }
}
