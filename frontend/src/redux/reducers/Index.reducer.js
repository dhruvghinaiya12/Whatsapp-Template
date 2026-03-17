import { combineReducers } from 'redux';
import adminReducer from './Admin.reducer';
import contactReducer from './contact.reducer';
import groupReducers from './group.reducer';
import apiSetupReducer from './apiSetup.reducer';
import templateReducer from './template.reducer';
import campaignReducer from './campaign.reducer';
import superAdminReducer from './SuperAdmin.reducer';
import PlanReducer from './Plan.reducer';
import ExtraAdminReducer from './ExtraAdmin.reducer';
import masterReducer from './Master.reducer';
import ChatReducer from './Chat.reducer';


const rootReducers = combineReducers({
    admin: adminReducer,
    contact: contactReducer,
    group: groupReducers,
    apiSetup: apiSetupReducer,
    template: templateReducer,
    campaign: campaignReducer,
    superAdmin: superAdminReducer,
    plan: PlanReducer,
    chat: ChatReducer,
    extraAdmin: ExtraAdminReducer,
    master: masterReducer,
})

export default rootReducers;