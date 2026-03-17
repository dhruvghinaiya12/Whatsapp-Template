import axios from 'axios';
import { BASEURL } from '../../baseUrl';
import { toast } from 'react-toastify';
import { getAllGroup } from './group.action';

export const ADD_CONTACT = 'ADD_CONTACT';
export const GET_ALL_CONTACTS = 'GET_ALL_CONTACTS';
export const GET_ALL_EXPORTS_CONTACTS = 'GET_ALL_EXPORTS_CONTACTS';
export const GET_CONTACT = 'GET_CONTACT';
export const UPDATE_CONTACT = 'UPDATE_CONTACT';
export const DELETE_CONTACT = 'DELETE_CONTACT';
export const MULTI_DELETE_CONTACT = 'MULTI_DELETE_CONTACT';
export const UNSUBSCRIBED_CONATCT = 'UNSUBSCRIBED_CONATCT';
export const IMPORT_BULK_CONTACT = 'IMPORT_BULK_CONTACT';
export const CHAT_CONTACT = 'CHAT_CONTACT';

const addContactAction = (payload) => ({ type: ADD_CONTACT, payload: payload });
const getAllContactAction = (payload) => ({
  type: GET_ALL_CONTACTS,
  payload: payload,
});
const getAllExportContactAction = (payload) => ({
  type: GET_ALL_EXPORTS_CONTACTS,
  payload: payload,
});
const getContactAction = (payload) => ({ type: GET_CONTACT, payload: payload });
const updateContactAction = (payload) => ({
  type: UPDATE_CONTACT,
  payload: payload,
});
const deleteContactAction = (payload) => ({
  type: DELETE_CONTACT,
  payload: payload,
});
const multiDelteAction = (payload) => ({
  type: MULTI_DELETE_CONTACT,
  payload: payload,
});
const unsubscribedContactAction = (payload) => ({
  type: UNSUBSCRIBED_CONATCT,
  payload: payload,
});
const chatContactAction = (payload) => ({
  type: CHAT_CONTACT,
  payload: payload,
});

export const importBulkContactAction = (data) => ({
  type: IMPORT_BULK_CONTACT,
  payload: data,
});

export const addContact = (payload, limits) => {
  return async (dispatch) => {
    try {
      const token = localStorage.getItem('token');
      await axios
        .post(`${BASEURL}/contacts`, payload, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        .then((res) => {
          dispatch(addContactAction(res?.data));
          toast.success(res?.data?.message);
          dispatch(getAllContacts(limits));
          dispatch(getAllGroup(limits));
        })
        .catch((error) => {
          console.log('Error', error);
          dispatch(addContactAction(error?.response));
        });
    } catch (error) {
      toast.error(error?.response?.data?.message);
      console.log('Error:', error);
    }
  };
};

// export const getAllContacts = (limits) => {
//     return async (dispatch) => {
//         try {
//             await axios.get(`${BASEURL}/contacts?page=${limits.page}&limit=${limits.limit}&search=${limits.search}&$`).then(res => {
//                 dispatch(getAllContactAction(res?.data));
//             }).catch(error => {
//                 console.log("Error", error);
//                 dispatch(getAllContactAction(error?.response));
//             })
//         } catch (error) {
//             toast.error(error?.response?.data?.message);
//             console.log('Error:', error);
//         }
//     }
// }

export const getAllContacts = (limits) => {
  return async (dispatch) => {
    try {
      const token = localStorage.getItem('token');
      const { page, limit, search, subscribed } = limits;

      let query = `?page=${page}&limit=${limit}&search=${search || ''}`;

      if (subscribed === true || subscribed === false) {
        query += `&subscribed=${subscribed}`;
      }

      const res = await axios.get(`${BASEURL}/contacts${query}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      dispatch(getAllContactAction(res?.data));
      dispatch(getAllExportContactAction(res?.data));
    } catch (error) {
      console.log('Error:', error);
      toast.error(error?.response?.data?.message || 'Something went wrong');
      dispatch(getAllContactAction(error?.response));
    }
  };
};

export const getAllExportContacts = (limits = {}) => {
  return async (dispatch) => {
    try {
      const token = localStorage.getItem('token');
      const { search, subscribed } = limits;

      let queryParams = [];

      if (search) queryParams.push(`search=${search}`);
      if (subscribed === true || subscribed === false) {
        queryParams.push(`subscribed=${subscribed}`);
      }

      const queryString =
        queryParams.length > 0 ? `?${queryParams.join('&')}` : '';

      const res = await axios.get(`${BASEURL}/contacts/export${queryString}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      dispatch(getAllExportContactAction(res?.data));
      return res;

      // toast.success(res?.data?.message || "Contacts exported successfully.")
    } catch (error) {
      console.log('Error:', error);
      toast.error(error?.response?.data?.message || 'Something went wrong');
      dispatch(getAllExportContactAction(error?.response));
    }
  };
};

export const getContact = (id) => {
  return async (dispatch) => {
    try {
      await axios
        .get(`${BASEURL}/contacts/${id}`)
        .then((res) => {
          dispatch(getContactAction(res?.data));
        })
        .catch((error) => {
          console.log('Error', error);
          dispatch(getContactAction(error?.response));
        });
    } catch (error) {
      toast.error(error?.response?.data?.message);
      console.log('Error:', error);
    }
  };
};

export const updateContact = (id, payload, limits) => {
  return async (dispatch) => {
    try {
      const token = localStorage.getItem('token');
      await axios
        .put(`${BASEURL}/contacts/${id}`, payload, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        .then((res) => {
          dispatch(updateContactAction(res?.data));
          toast.success(res?.data?.message);
          dispatch(getAllContacts(limits));
        })
        .catch((error) => {
          console.log('Error', error);
          dispatch(updateContactAction(error?.response));
        });
    } catch (error) {
      toast.error(error?.response?.data?.message);
      console.log('Error:', error);
    }
  };
};

export const deleteContact = (id, limits) => {
  return async (dispatch) => {
    try {
      await axios
        .delete(`${BASEURL}/contacts/${id}`)
        .then((res) => {
          dispatch(deleteContactAction(res?.data));
          toast.success(res?.data?.message);
          dispatch(getAllContacts(limits));
        })
        .catch((error) => {
          console.log('Error', error);
          dispatch(deleteContactAction(error?.response));
        });
    } catch (error) {
      toast.error(error?.response?.data?.message);
      console.log('Error:', error);
    }
  };
};

export const multiDeleteContact = (payload, limits) => {
  return async (dispatch) => {
    try {
      await axios
        .post(`${BASEURL}/contacts/multipleDelete`, payload)
        .then((res) => {
          dispatch(multiDelteAction(res?.data));
          toast.success(res?.data?.message);
          dispatch(getAllContacts(limits));
          dispatch(getAllGroup(limits));
        })
        .catch((error) => {
          console.log('Error', error);
          dispatch(multiDelteAction(error?.message));
        });
    } catch (error) {
      toast.error(error?.response?.data?.message);
      console.log('Error', error);
    }
  };
};

export const unsubscribedContact = (id, limits) => {
  return async (dispatch) => {
    try {
      await axios
        .put(`${BASEURL}/contacts/unsubscribe/${id}`)
        .then((res) => {
          dispatch(unsubscribedContactAction(res?.data));
          dispatch(getAllContacts(limits));
        })
        .catch((error) => {
          console.log('Error', error);
          dispatch(unsubscribedContactAction(error?.message));
        });
    } catch (error) {
      toast.error(error?.response?.data?.message);
      console.log('Error', error);
    }
  };
};

export const bulkImport = (
  file,
  groupId,
  limits = { page: 1, limit: 10, search: '' },
) => {
  return async (dispatch) => {
    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('file', file);
      if (groupId) {
        formData.append('groupId', groupId);
      }

      const res = await axios.post(
        `${BASEURL}/contacts/import-contacts`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            Authorization: `Bearer ${token}`,
          },
        },
      );

      dispatch(importBulkContactAction(res.data));
      dispatch(getAllContacts(limits));
      dispatch(getAllGroup(limits));
      console.log('📥 Bulk import  Response:', res?.data);
      if (res?.data?.success && res?.data?.inserted > 0) {
        toast.success(res?.data?.message);
      } else {
        toast.warn(res?.data?.message || 'No contacts imported.');
      }
    } catch (error) {
      console.error('Import Error:', error);
      toast.error(
        error?.response?.data?.message || 'Failed to import contacts.',
      );
    }
  };
};

export const chatContacts = (limits = {}) => {
  return async (dispatch) => {
    try {
      const token = localStorage.getItem('token');
      const { search, subscribed } = limits;

      let queryParams = [];

      if (search) queryParams.push(`search=${search}`);
      if (subscribed === true || subscribed === false) {
        queryParams.push(`subscribed=${subscribed}`);
      }

      const queryString =
        queryParams.length > 0 ? `?${queryParams.join('&')}` : '';

      const res = await axios.get(`${BASEURL}/contacts/chat${queryString}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      dispatch(chatContactAction(res?.data));
      return res;
    } catch (error) {
      console.log('Error:', error);
      toast.error(error?.response?.data?.message || 'Something went wrong');
      dispatch(chatContactAction(error?.response));
    }
  };
};
