import React from 'react';

import { Icon } from '@chakra-ui/react';
import {
  MdPerson,
  MdDashboard,
  MdContacts,
  MdFilter9Plus,
  MdHome,
} from 'react-icons/md';
import {
  FaEnvelope,
  FaLayerGroup,
  FaUserCheck,
  FaUserClock,
  FaUsers,
} from 'react-icons/fa6';
import { FaCodeBranch } from 'react-icons/fa6';
import { BiMessage } from 'react-icons/bi';
import { CgTemplate } from 'react-icons/cg';
import { GrUserAdmin } from 'react-icons/gr';
import { RiCoupon3Line, RiLockPasswordLine } from 'react-icons/ri';

// Admin Imports
import SignIn from 'views/auth/signIn';
import Dashboard from 'views/master/whatsapp/components/dashboard/Dashboard';
import ContactManagement from 'views/master/whatsapp/components/ContactManagement/ContactManagement';
import Campaigns from 'views/master/whatsapp/components/campaign/Campaigns';
import WhatsAppTemplates from 'views/master/whatsapp/components/Tamplates/WhatsAppTemplates';
import APISetup from 'views/master/whatsapp/components/ApiPages/APISetup';
import CreateTemplates from 'views/master/whatsapp/components/Tamplates/CreateTemplates';
import CreateCampaign from 'views/master/whatsapp/components/campaign/CreateCampaign';
import ViewReport from 'views/master/whatsapp/components/dashboard/report/ViewReport';
import SuperAdminDashboard from '../src/views/SuperAdmin/default/index';
import SubAdminList from 'views/SuperAdmin/admin';
import SuperAdminList from 'views/SuperAdmin/superAdmins';
import ActiveAdminList from 'views/SuperAdmin/activeAdmin';
import ExpiredAdminList from 'views/SuperAdmin/expiredAdmin';
import PlanList from 'views/SuperAdmin/plans';
import Branch from 'views/master/branch';
import ExtraAdminList from 'views/master/admins';
import ChangePasswordRequest from 'views/master/ChnagePass';
import ChatUI from 'views/master/whatsapp/components/Chat/ChatUI';

const type = localStorage.getItem('type');

const isAuthenticated = localStorage.getItem('isAuthenticated');

let routes = [];

if (!isAuthenticated) {
  routes.push({
    name: 'Sign In',
    layout: '/auth',
    path: '/sign-in',
    icon: <Icon as={MdPerson} width="20px" height="20px" color="inherit" />,
    component: <SignIn />,
  });
}

if (type === 'Admin') {
  routes.push(
    {
      name: 'Dashboard',
      layout: '/master',
      path: '/masterDashboard',
      icon: <MdDashboard width="20px" height="20px" color="inherit" />,
      component: <Dashboard />,
    },
    {
      name: 'ViewReport',
      layout: '/master',
      path: '/viewreport/:id',
      icon: <FaCodeBranch width="20px" height="20px" color="inherit" />,
      component: <ViewReport />,
    },
    {
      name: 'Contacts',
      layout: '/master',
      path: '/contacts',
      icon: <MdContacts width="20px" height="20px" color="inherit" />,
      component: <ContactManagement />,
    },
    {
      name: 'Campaigns',
      layout: '/master',
      path: '/campaigns',
      icon: <FaEnvelope width="20px" height="20px" color="inherit" />,
      component: <Campaigns />,
    },
    {
      name: 'CreateCampaign',
      layout: '/master',
      path: '/CreateCampaign',
      icon: <FaLayerGroup width="20px" height="20px" color="inherit" />,
      component: <CreateCampaign />,
    },
    {
      name: 'Templates',
      layout: '/master',
      path: '/templates',
      icon: <CgTemplate width="20px" height="20px" color="inherit" />,
      component: <WhatsAppTemplates />,
    },
    // {
    //   name: 'API Setup',
    //   layout: '/master',
    //   path: '/apiSetup',
    //   icon: <MdFilter9Plus width="20px" height="20px" color="inherit" />,
    //   component: <APISetup />,
    // },
    {
      name: 'Create Templates',
      layout: '/master',
      path: '/create-template',
      icon: <BiMessage width="20px" height="20px" color="inherit" />,
      component: <CreateTemplates />,
    },
    {
      name: 'Chat',
      layout: '/master',
      path: '/chat',
      icon: <BiMessage width="20px" height="20px" color="inherit" />,
      component: <ChatUI />,
    },
    {
      name: 'Branch',
      layout: '/master',
      path: '/branch',
      icon: <FaCodeBranch width="20px" height="20px" color="inherit" />,
      component: <Branch />,
    },
    {
      name: 'Master',
      layout: '/master',
      path: '/masters',
      icon: (
        <Icon as={GrUserAdmin} width="20px" height="20px" color="inherit" />
      ),
      component: <ExtraAdminList />,
    },
    {
      name: 'Change Password',
      layout: '/master',
      path: '/changePassword',
      icon: <RiLockPasswordLine width="20px" height="20px" color="inherit" />,
      component: <ChangePasswordRequest />,
    },
  );
}

if (type === 'Admin2') {
  routes.push(
    {
      name: 'Dashboard',
      layout: '/master',
      path: '/masterDashboard',
      icon: <MdDashboard width="20px" height="20px" color="inherit" />,
      component: <Dashboard />,
    },
    {
      name: 'ViewReport',
      layout: '/master',
      path: '/viewreport/:id',
      icon: <FaCodeBranch width="20px" height="20px" color="inherit" />,
      component: <ViewReport />,
    },
    {
      name: 'Contacts',
      layout: '/master',
      path: '/contacts',
      icon: <MdContacts width="20px" height="20px" color="inherit" />,
      component: <ContactManagement />,
    },
    {
      name: 'Campaigns',
      layout: '/master',
      path: '/campaigns',
      icon: <FaEnvelope width="20px" height="20px" color="inherit" />,
      component: <Campaigns />,
    },
    {
      name: 'CreateCampaign',
      layout: '/master',
      path: '/CreateCampaign',
      icon: <FaLayerGroup width="20px" height="20px" color="inherit" />,
      component: <CreateCampaign />,
    },

    {
      name: 'Templates',
      layout: '/master',
      path: '/templates',
      icon: <CgTemplate width="20px" height="20px" color="inherit" />,
      component: <WhatsAppTemplates />,
    },
    // {
    //   name: 'API Setup',
    //   layout: '/master',
    //   path: '/apiSetup',
    //   icon: <MdFilter9Plus width="20px" height="20px" color="inherit" />,
    //   component: <APISetup />,
    // },
    {
      name: 'Create Templates',
      layout: '/master',
      path: '/create-template',
      icon: <BiMessage width="20px" height="20px" color="inherit" />,
      component: <CreateTemplates />,
    },
    {
      name: 'Chat',
      layout: '/master',
      path: '/chat',
      icon: <BiMessage width="20px" height="20px" color="inherit" />,
      component: <ChatUI />,
    },
    {
      name: 'Branch',
      layout: '/master',
      path: '/branch',
      icon: <FaCodeBranch width="20px" height="20px" color="inherit" />,
      component: <Branch />,
    },
  );
}

if (type === 'SuperAdmin') {
  routes.push(
    {
      name: 'Super Admin Dashboard',
      layout: '/superadmin',
      path: '/dashboard',
      icon: <Icon as={MdHome} width="20px" height="20px" color="inherit" />,
      component: <SuperAdminDashboard />,
    },
    {
      name: 'Admin User',
      layout: '/superadmin',
      icon: <FaUsers width="20px" height="20px" color="inherit" />,
      path: '/adminusers',
      component: <SubAdminList />,
      children: [
        {
          name: 'Super Admin',
          layout: '/superadmin',
          path: '/superadmins',
          icon: (
            <Icon as={GrUserAdmin} width="20px" height="20px" color="inherit" />
          ),
          component: <SuperAdminList />,
        },
        {
          name: 'All Admin Users',
          layout: '/superadmin',
          icon: <FaUsers width="20px" height="20px" color="inherit" />,
          path: '/alladminusers',
          component: <SubAdminList />,
        },
        {
          name: 'Active Admin Users',
          layout: '/superadmin',
          icon: <FaUserCheck width="20px" height="20px" color="inherit" />,
          path: '/activeadminusers',
          component: <ActiveAdminList />,
        },
        {
          name: 'Expired Admin Users',
          layout: '/superadmin',
          icon: <FaUserClock width="20px" height="20px" color="inherit" />,
          path: '/expiredadminusers',
          component: <ExpiredAdminList />,
        },
      ],
    },
    {
      name: 'Plans',
      layout: '/superadmin',
      path: '/plans',
      icon: <RiCoupon3Line width="20px" height="20px" color="inherit" />,
      component: <PlanList />,
    },
  );
}

if (type === 'SuperAdmin2') {
  routes.push(
    {
      name: 'Super Admin Dashboard',
      layout: '/superadmin',
      path: '/dashboard',
      icon: <Icon as={MdHome} width="20px" height="20px" color="inherit" />,
      component: <SuperAdminDashboard />,
    },
    {
      name: 'Admin User',
      layout: '/superadmin',
      icon: <FaUsers width="20px" height="20px" color="inherit" />,
      path: '/adminusers',
      component: <SubAdminList />,
      children: [
        {
          name: 'All Admin Users',
          layout: '/superadmin',
          icon: <FaUsers width="20px" height="20px" color="inherit" />,
          path: '/alladminusers',
          component: <SubAdminList />,
        },
        {
          name: 'Active Admin Users',
          layout: '/superadmin',
          icon: <FaUserCheck width="20px" height="20px" color="inherit" />,
          path: '/activeadminusers',
          component: <ActiveAdminList />,
        },
        {
          name: 'Expired Admin Users',
          layout: '/superadmin',
          icon: <FaUserClock width="20px" height="20px" color="inherit" />,
          path: '/expiredadminusers',
          component: <ExpiredAdminList />,
        },
      ],
    },
    {
      name: 'Plans',
      layout: '/superadmin',
      path: '/plans',
      icon: <RiCoupon3Line width="20px" height="20px" color="inherit" />,
      component: <PlanList />,
    },
  );
}

export default routes;
