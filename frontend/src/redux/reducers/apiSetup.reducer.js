import { CREATE_API_SETUP, GET_API_SETUP, POST_LONG_LIVED_TOKEN, UPDATE_API_SETUP, } from "../actions/apiSetup.action"


const initialState = {
  createApiSetup: null,
  getApiSetup: null,
  updateApiSetup: null,
  longLivedToken: null
};

const apiSetupReducer = (state = initialState, action) => {
  switch (action.type) {
    case CREATE_API_SETUP:
      return { ...state, createApiSetup: action.payload };
    case GET_API_SETUP:
      return { ...state, getApiSetup: action.payload };
    case UPDATE_API_SETUP:
      return { ...state, updateApiSetup: action.payload };
    case POST_LONG_LIVED_TOKEN:
      return { ...state, longLivedToken: action.payload };
    default:
      return state;
  }
};

export default apiSetupReducer