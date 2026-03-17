import React, { useState, useEffect } from 'react';
import { NavLink, useLocation, useParams } from 'react-router-dom';
import {
  Box,
  Flex,
  HStack,
  Text,
  useColorModeValue,
  Collapse,
} from '@chakra-ui/react';
import { ChevronDownIcon, ChevronUpIcon } from '@chakra-ui/icons';
import routes from '../../../routes';

function SidebarLinks() {
  const location = useLocation();
  const id=useParams()
  const whatsappGreen = '#25D366';
  const textColor = useColorModeValue('#8F9BBA', 'white');
  const [openDropdowns, setOpenDropdowns] = useState({});

  const relatedParentPaths = [
    { child: '/master/CreateCampaign', parent: '/master/campaigns' },
    { child: '/master/create-template', parent: '/master/templates' },
    { childPattern: /^\/master\/viewreport\/[^/]+$/, parent: '/master/masterDashboard' }
  ];

  const isRouteOrChildActive = (route) => {
    const currentPath = location.pathname;
    const fullPath = `${route.layout || ''}${route.path || ''}`;
  
    if (currentPath === fullPath || currentPath.startsWith(fullPath)) {
      return true;
    }
  
    for (const entry of relatedParentPaths) {
      if (entry.child && currentPath === entry.child && fullPath === entry.parent) {
        return true;
      }
  
      if (entry.childPattern && entry.childPattern.test(currentPath) && fullPath === entry.parent) {
        return true;
      }
    }
  
    if (route.children) {
      return route.children.some(
        (child) =>
          currentPath === `${child.layout || ''}${child.path || ''}` ||
          currentPath.startsWith(`${child.layout || ''}${child.path || ''}`)
      );
    }
  
    return false;
  };
  
  
  useEffect(() => {
    const activeDropdowns = {};

    filterRoutes(routes).forEach((route) => {
      if (route.children && isRouteOrChildActive(route)) {
        const routePath = route.path || '';
        activeDropdowns[routePath] = true;
      }
    });

    setOpenDropdowns(activeDropdowns);
  }, [location.pathname]);

  const handleDropdownToggle = (path) => {
    setOpenDropdowns((prev) => ({
      ...prev,
      [path]: !prev[path],
    }));
  };

  const filterRoutes = (routes) =>
    routes.filter(
      (route) =>
        ![
          'Clinical',
          'Account Info',
          'Generate Bill',
          'View Lead',
          'Voucher',
          'Patient Image',
          'Call Log',
          'Referral Page',
          'CreateCampaign',
          'Create Templates',
          "ViewReport",
          'Change Password'
        ].includes(route.name)
    );

  const renderLinks = (routes, isChild = false) =>
    filterRoutes(routes).map((route, index) => {
      const routePath = route.path || '';
      const fullPath = `${route.layout || ''}${routePath}`;
      const isActive = isRouteOrChildActive(route);
      const isDropdownOpen = openDropdowns[routePath] || false;

      return (
        <Box key={index}>
          <Box
            as={NavLink}
            to={route.children ? '#' : fullPath}
            onClick={() => route.children && handleDropdownToggle(routePath)}
            borderRadius="md"
            textDecoration="none"
            bg={isActive ? 'rgba(37, 211, 102, 0.15)' : 'transparent'}
            _hover={
              isActive
                ? {
                  bg: 'rgba(37, 211, 102, 0.15)',
                  color: whatsappGreen,
                }
                : {
                  color: whatsappGreen,
                }
            }
            transition="all 0.2s ease-in-out"
            display="block"
          >
            <HStack
              spacing="16px"
              py="10px"
              px={isChild ? '16px' : '10px'}
              align="center"
            >
              <Flex align="center" gap="3" flex="1">
                <Box
                  color={isActive ? whatsappGreen : textColor}
                  fontSize="lg"
                  transition="color 0.2s ease-in-out"
                >
                  {route.icon}
                </Box>
                <Text
                  fontWeight={isActive ? 'bold' : 'normal'}
                  fontSize="md"
                  color={isActive ? whatsappGreen : textColor}
                  transition="color 0.2s ease-in-out"
                >
                  {route.name}
                </Text>
              </Flex>

              {route.children && (
                <Box color={textColor}>
                  {isDropdownOpen ? (
                    <ChevronUpIcon boxSize={5} />
                  ) : (
                    <ChevronDownIcon boxSize={5} />
                  )}
                </Box>
              )}
            </HStack>
          </Box>

          {route.children && (
            <Collapse in={openDropdowns[routePath]}>
              <Box pl="15px" mt="1">{renderLinks(route.children, true)}</Box>
            </Collapse>
          )}
        </Box>
      );
    });

  return <>{renderLinks(routes)}</>;
}

export default SidebarLinks;
