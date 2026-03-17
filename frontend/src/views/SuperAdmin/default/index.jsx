// import {
//   Box,
//   SimpleGrid,
// } from "@chakra-ui/react";

// import MiniStatistics from "components/card/MiniStatistics";
// import IconBox from "components/icons/IconBox";
// import React from "react";
// import { useDispatch, useSelector } from "react-redux";
// import { FaFileContract,FaHome, FaUserTimes } from "react-icons/fa";
// import { FaUser, FaUserCheck } from "react-icons/fa6";
// import { Link } from 'react-router-dom';
// import { useEffect } from "react";
// import { getAdmins, getAdminManager, getExpiredAdmins, getDashboardCounts } from "../../../redux/actions/SuperAdmin.action";

// // ... rest of the code remains the same
// export default function UserReports() {
//   const superAdminData = useSelector((state) => state.superAdmin)
//   const counts = superAdminData?.dashboardCounts?.data;
//   const dispatch = useDispatch()

//   useEffect(() => {
//     dispatch(getDashboardCounts())
//   }, [])


//   return (
//     <>
//       <div className="mt-[100px]"></div>
//       <Box pt={{ base: "20px", md: "40px", xl: "50px" }}>
//         <SimpleGrid
//           columns={{ base: 1, md: 2, lg: 3, "2xl": 4 }}
//           gap='20px'
//           mb='20px'>
//           <Link to={"/superadmin/alladminusers"}>
//             <MiniStatistics
//                bgColor="#FFE4C4"// Bisque color for Lead card
//               startContent={
//                 <IconBox
//                   w='56px'
//                   h='56px'
//                   className='text-theme-dark bg-[#E6EFF7]'
//                   icon={
//                     <FaUser className="text-[24px]" />
//                   }
//                 />
//               }
//               name='Total Admin'
//               // value={CountData?.leadsCount || 0}
//               value={counts?.activeAdmin + counts?.expiredAdmin || 0}
//             />
//           </Link>
//           <Link to={"/superadmin/activeadminusers"}>
//             <MiniStatistics
//             bgColor="#E0FFFF"// Light Cyan color
//               startContent={
//                 <IconBox
//                   w='56px'
//                   h='56px'
//                   className='text-theme-dark bg-[#E6EFF7]'
//                   icon={
//                     <FaUserCheck className="text-[24px]" />
//                   }
//                 />
//               }
//               name='Total Active Admin'
//               // value={CountData?.leadsCount || 0}
//               value={counts?.activeAdmin || 0}
//             />
//           </Link>
//           <Link to={"/superadmin/expiredadminusers"}>
//             <MiniStatistics
//              bgColor="#F0FFF0" // Honeydew color 
//               startContent={
//                 <IconBox
//                   w='56px'
//                   h='56px'
//                   className='text-theme-dark bg-[#E6EFF7]'
//                   icon={
//                     <FaUserTimes className="text-[24px]" />
//                   }
//                 />
//               }
//               name='Total Expired Admin'
//               value={counts?.expiredAdmin || 0}
//             />
//           </Link>
//           <Link to={"/superadmin/plans"}>
//             <MiniStatistics
//              bgColor="#F5F5F5" // Light Gray
//               startContent={
//                 <IconBox
//                   w='56px'
//                   h='56px'
//                   className='text-theme-dark bg-[#E6EFF7]'
//                   icon={
//                     <FaFileContract className="text-[24px]" />
//                   }
//                 />
//               }
//               name='Total Plan'
//               value={counts?.totalPlans || 0}
//             />
//           </Link>
//         </SimpleGrid>
//       </Box>
//       <Box>
//         {/* <TotalLeadsChart /> */}
//       </Box>
//     </>
//   );
// }
import { Box, SimpleGrid, Flex, Text, Icon } from "@chakra-ui/react";
import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FaFileContract, FaUser, FaUserCheck, FaUserTimes } from "react-icons/fa";
import { Link } from "react-router-dom";
import { getDashboardCounts } from "../../../redux/actions/SuperAdmin.action";

export default function UserReports() {
  const superAdminData = useSelector((state) => state.superAdmin);
  const counts = superAdminData?.dashboardCounts?.data;
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(getDashboardCounts());
  }, [dispatch]);

  const summaryCards = [
    {
      label: "Total Admin",
      value: counts?.activeAdmin + counts?.expiredAdmin || 0,
      icon: FaUser,
      bg: "#D4EDDA", // Green background (similar to Subscribed Contacts)
      iconColor: "green.600",
      link: "/superadmin/alladminusers",
    },
    {
      label: "Total Active Admin",
      value: counts?.activeAdmin || 0,
      icon: FaUserCheck,
      bg: "#D1ECF1", // Blue background (similar to WhatsApp Sent)
      iconColor: "blue.500",
      link: "/superadmin/activeadminusers",
    },
    {
      label: "Total Expired Admin",
      value: counts?.expiredAdmin || 0,
      icon: FaUserTimes,
      bg: "#F8D7DA", // Red background (similar to Unsubscribed Contacts)
      iconColor: "red.500",
      link: "/superadmin/expiredadminusers",
    },
    {
      label: "Total Plan",
      value: counts?.totalPlans || 0,
      icon: FaFileContract,
      bg: "#FFF3CD", // Yellow background (similar to Campaigns)
      iconColor: "orange.400",
      link: "/superadmin/plans",
    },
  ];

  return (
    <Box p={6} bg="gray.50" minH="100vh" mt="100px">
      <Text fontSize="2xl" fontWeight="bold" mb={4}>
        Dashboard Overview
      </Text>

      <SimpleGrid columns={{ base: 1, sm: 2, md: 3, "2xl": 4 }} spacing={5} mb={8}>
        {summaryCards.map((card, i) => (
          <Link key={i} to={card.link}>
            <Box
              bg={card.bg}
              p={5}
              borderRadius="xl"
              boxShadow="md"
              transition="all 0.2s"
              _hover={{ boxShadow: "lg" }}
            >
              <Flex align="center" gap={4}>
                <Icon as={card.icon} boxSize={7} color={card.iconColor} />
                <Box>
                  <Text fontSize="sm" color="gray.700" fontWeight="medium">
                    {card.label}
                  </Text>
                  <Text fontSize="2xl" fontWeight="bold" color="gray.900">
                    {card.value}
                  </Text>
                </Box>
              </Flex>
            </Box>
          </Link>
        ))}
      </SimpleGrid>
    </Box>
  );
}