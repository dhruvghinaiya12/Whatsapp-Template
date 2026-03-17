import axios from "axios"
import { CREATE_API_SETUP } from "./apiSetup.action"
import { BASEURL } from "baseUrl"
import { toast } from "react-toastify"

export const CREATE_TEMPLATE = "CREATE_TEMPLATE"
export const GET_TEMPLATES = "GET_TEMPLATES"
export const DELETE_TEMPLATE = "DELETE_TEMPLATE"

const createTemplateAction = (payload) => ({ type: CREATE_API_SETUP, payload: payload })
const getTemplatesAction = (payload) => ({ type: GET_TEMPLATES, payload: payload })
const deleteTemplateAction = (payload) => ({ type: DELETE_TEMPLATE, payload: payload })


export const createTemplate = (payload) => {
    return async (dispatch) => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.post(`${BASEURL}/templates/`, payload, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                }
            });
            dispatch(createTemplateAction(res?.data));
            dispatch(getTemplates());
            toast.success(res?.data?.message || "Template Created Successfully") 
        } catch (error) {
            console.log("Error", error);
            toast.error(error?.response?.data?.message || "Something went wrong!");
            dispatch(createTemplateAction(error?.message));
        }
    }
};

export const getTemplates = () => {
    return async (dispatch) => {
        try {
            const token = localStorage.getItem('token');
            await axios.get(`${BASEURL}/templates`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                }
            }).then(res => {
                dispatch(getTemplatesAction(res?.data))
            }).catch(error => {
                console.log("Error", error)
                dispatch(getTemplatesAction(error?.message))
            })
        } catch (error) {
            toast.error(error?.response?.data?.message)
            console.log("Error", error)
        }
    }
}

export const deleteTemplate = (name) => {
    return async (dispatch) => {
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`${BASEURL}/templates/${name}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                }
            }).then(res => {
                dispatch(deleteTemplateAction(res?.data))
                toast.success(res?.data?.message)
                dispatch(getTemplates())
            }).catch(error => {
                dispatch(deleteTemplateAction(error?.response))
            })
        } catch (error) {
            toast.error(error?.response?.data?.message)
            console.log("Error", error)
        }
    }
}
