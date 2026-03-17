import axios from "axios"
import { BASEURL } from "baseUrl"
import { toast } from "react-toastify"
import { getAllContacts } from "./contact.action"

export const GET_ALL_GROUPS = 'GET_ALL_GROUPS'
export const GET_ALL_GROUPS_DROPDOWN = 'GET_ALL_GROUPS_DROPDOWN'
export const CREATE_GROUP = 'CREATE_GROUP'
export const ADD_CONTACT = 'ADD_CONTACT'
export const DELETE_CONTACT = 'DELETE_CONTACT'
export const DELETE_GROUP = 'DELETE_GROUP'
export const LIST_GROUP_CONTACT = 'LIST_GROUP_CONTACT'
export const GET_GROUP_BY_ID = 'GET_GROUP_BY_ID ';
export const ADD_BULK_CONTACT = 'ADD_BULK_CONTACT';
export const IMPORT_BULK_CONTACT = 'IMPORT_BULK_CONTACT';
const getAllGroupAction = (payload) => ({ type: GET_ALL_GROUPS, payload: payload })
const getAllGroupDropdownAction = (payload) => ({ type: GET_ALL_GROUPS_DROPDOWN, payload: payload })
const createGroupAction = (payload) => ({ type: CREATE_GROUP, payload: payload })
const addContactAction = (payload) => ({ type: ADD_CONTACT, payload: payload })
const deleteContactAction = (payload) => ({ type: DELETE_CONTACT, payload: payload })
const deleteGroupAction = (payload) => ({ type: DELETE_GROUP, payload: payload })
const listGroupContactAction = (payload) => ({ type: LIST_GROUP_CONTACT, payload: payload })
const getGroupByIdAction = (payload) => ({ type: GET_GROUP_BY_ID, payload: payload });
export const importBulkContactAction = (data) => ({
    type: IMPORT_BULK_CONTACT,
    payload: data,
});

export const getAllGroup = (limits = {}) => {
    return async (dispatch) => {
        try {
            const token = localStorage.getItem('token');
            const { page, limit, search } = limits;

            let queryParams = [];
            if (page) queryParams.push(`page=${page}`);
            if (limit) queryParams.push(`limit=${limit}`);
            if (search) queryParams.push(`search=${encodeURIComponent(search)}`);

            const queryString = queryParams.length > 0 ? `?${queryParams.join('&')}` : '';

            const res = await axios.get(`${BASEURL}/groups${queryString}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                }
            });
            dispatch(getAllGroupAction(res?.data));
        } catch (error) {
            console.log('Error:', error);
            toast.error(error?.response?.data?.message || 'Something went wrong');
            dispatch(getAllGroupAction(error?.response));
        }
    };
};

export const getAllGroupDropdown = (limits = {}) => {
    return async (dispatch) => {
        try {
            const token = localStorage.getItem('token');
            const { search } = limits;

            let queryParams = [];
            if (search) queryParams.push(`search=${encodeURIComponent(search)}`);

            const queryString = queryParams.length > 0 ? `?${queryParams.join('&')}` : '';

            const res = await axios.get(`${BASEURL}/groups/dropdown${queryString}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                }
            });
            dispatch(getAllGroupDropdownAction(res?.data));
        } catch (error) {
            console.log('Error:', error);
            toast.error(error?.response?.data?.message || 'Something went wrong');
            dispatch(getAllGroupDropdownAction(error?.response));
        }
    };
};

export const createGroup = (payload, limits) => {
    return async (dispatch) => {
        try {
            const token = localStorage.getItem('token');
            await axios.post(`${BASEURL}/groups/create`, payload, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                }
            }).then(res => {
                dispatch(createGroupAction(res?.data));
                toast.success(res?.data?.message)
                dispatch(getAllGroup(limits))
            }).catch(error => {
                console.log("Erro", error)
                dispatch(createGroup(error?.message))
            })
        } catch (error) {
            toast.error(error?.response?.data?.message);
            console.log('Error:', error);
        }
    }
}

export const deleteGroupContact = (id, payload, limits) => {
    return async (dispatch) => {
        try {
            await axios.post(`${BASEURL}/groups/remove-contact/${id}`, payload).then(res => {
                dispatch(deleteContactAction(res?.data));
                toast.success(res?.data?.message)
                dispatch(getAllGroup(limits))
            }).catch(error => {
                console.log("Erro", error)
                dispatch(deleteGroupContact(error?.message))
            })
        } catch (error) {
            toast.error(error?.response?.data?.message);
            console.log('Error:', error);
        }
    }
}

export const addContactToGroup = (id, payload, limits) => {
    return async (dispatch) => {
        try {
            await axios.post(`${BASEURL}/groups/add-contact/${id}`, payload).then(res => {
                dispatch(addContactAction(res?.data));
                toast.success(res?.data?.message)
                dispatch(getAllGroup(limits))
            }).catch(error => {
                console.log("Error", error)
                dispatch(addContactToGroup(error?.message))
            })
        } catch (error) {
            toast.error(error?.response?.data?.message);
            console.log('Error:', error);
        }
    }
}

export const deleteGroup = (id, limits) => {
    return async (dispatch) => {
        try {
            await axios.delete(`${BASEURL}/groups/${id}`).then(res => {
                dispatch(deleteGroupAction(res?.data));
                toast.success(res?.data?.message)
                dispatch(getAllGroup(limits))
            }).catch(error => {
                console.log("Erro", error)
                dispatch(deleteGroup(error?.message))
            })
        } catch (error) {
            toast.error(error?.response?.data?.message);
            console.log('Error:', error);
        }
    }
}

export const listGroupContact = (id, limits) => {
    return async (dispatch) => {
        try {
            await axios.post(`${BASEURL}/groups/contacts/${id}?page=${limits.page}&limit=${limits.limit}&search=${limits.search}`).then(res => {
                dispatch(listGroupContactAction(res?.data));
                dispatch(getAllGroup(limits))
            }).catch(error => {
                console.log("Error", error)
                dispatch(listGroupContact(error?.message))
            })
        } catch (error) {
            toast.error(error?.response?.data?.message);
            console.log('Error:', error);
        }
    }
}


export const GetGroupById = (id) => {
    return async (dispatch) => {
        try {
            const res = await axios.get(`${BASEURL}/groups/${id}`);
            console.log("res",res)
            dispatch(getGroupByIdAction(res?.data?.data));
            return res || {};
        } catch (error) {
            toast.error(error?.response?.data?.message);
            console.log('Error:', error);
            dispatch(getGroupByIdAction({}));
        }
    };
};


// export const addBulkContactToGroup = (id, payload, limits) => {
//   return async (dispatch) => {
//     try {
//       const res = await axios.post(`${BASEURL}contacts/import-contacts/${id}`, payload);
//       dispatch(addBulkContactAction(res?.data));
//       dispatch(getAllGroup(limits));
//     } catch (error) {
//       console.error("Error adding bulk contacts to group:", error);
//       toast.error(error?.response?.data?.message || "Failed to add contacts to group");
//     }
//   };
// };
export const addBulkContactToGroup = (file,groupId,limits) => {
    return async (dispatch) => {
        try {
            const formData = new FormData();
            formData.append("file", file);
               formData.append("groupId", groupId);

            const res = await axios.post(`${BASEURL}/contacts/import-contacts`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            dispatch(importBulkContactAction(res.data));
          dispatch(getAllContacts({ page: 1, limit: 10, search: '' }));
           dispatch(getAllGroup(limits))
           toast.success(res?.data?.message)
        } catch (error) {
            console.error("Import Error:", error);
            toast.error(error?.response?.data?.message || "Failed to import contacts.");
        }
    };
};

