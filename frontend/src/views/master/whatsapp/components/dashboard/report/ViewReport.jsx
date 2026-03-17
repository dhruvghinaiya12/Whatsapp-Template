// import {
//   Box,
//   Flex,
//   Text,
//   Table,
//   Thead,
//   Tbody,
//   Tr,
//   Th,
//   Td,
//   TableContainer,
//   Input,
//   Select,
//   Popover,
//   PopoverTrigger,
//   PopoverContent,
//   PopoverArrow,
//   PopoverBody,
// } from '@chakra-ui/react';
// import axios from 'axios';
// import { BASEURL } from 'baseUrl';
// import React, { useState, useEffect } from 'react';
// import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
// import 'react-circular-progressbar/dist/styles.css';
// import { useSpring, animated } from 'react-spring';
// import { getApiSetup } from '../../../../../../redux/actions/apiSetup.action';
// import { useParams, useNavigate } from 'react-router-dom';
// import { useSelector, useDispatch } from 'react-redux';

// const ViewReport = () => {
//   const { id: campaignId } = useParams();
//   const navigate = useNavigate();
//   const [reportData, setReportData] = useState([]);
//   const [counts, setCounts] = useState({
//     total: 0,
//     sent: 0,
//     failed: 0,
//     delivered: 0,
//     read: 0,
//   });
//   const [ownerName, setOwnerName] = useState('');
//   const apiSetup = useSelector((state) => state.apiSetup);
//   const apiSetupData = apiSetup?.getApiSetup?.data?.name;
  
//   const dispatch = useDispatch();
//   useEffect(() => {
//     window.scrollTo({ top: 0, behavior: 'smooth' });
//     const fetchReport = async () => {
//       try {
//         const token = localStorage.getItem('token');
//         const response = await axios.get(
//           `${BASEURL}/campaigns/${campaignId}/report`,
//           {
//             headers: {
//               Authorization: `Bearer ${token}`,
//             },
//           },
//         );
//         setReportData(response.data?.data || []);
//         // console.log(response.data?.data);
//         setCounts(response.data?.counts || { total: 0, sent: 0, failed: 0 });
//       } catch (error) {
//         console.error('Error fetching report:', error);
//       }
//     };

//     if (campaignId) {
//       fetchReport();
//       dispatch(getApiSetup());
//     }
//   }, [campaignId]);
//   useEffect(() => {
//     if (apiSetupData) {
//       setOwnerName(apiSetupData);
//     }
//   }, [apiSetupData]);
//   // const getPercentage = (count) => {
//   //     if (!counts.total) return "0%";
//   //     const percentage = (count / counts.total) * 100;
//   //     return percentage === 100 ? "100%" : `${percentage.toFixed(1)}%`;
//   // };

//   return (
//     <Box minHeight="100vh" p="6" mt="12 ">
//       <Box mb="4">
//         <Text fontSize="lg">
//           <Text as="span" fontWeight="bold">
//             Campaign Name :{' '}
//           </Text>
//           {reportData[0]?.campaignName || '-'}
//         </Text>
//         <Text fontSize="sm" color="#4F4F4F">
//           <Text as="span">Sent on </Text>
//           {reportData[0]?.date
//             ? new Date(reportData[0].date).toLocaleString('en-GB', {
//                 day: '2-digit',
//                 month: 'short',
//                 year: 'numeric',
//                 hour: '2-digit',
//                 minute: '2-digit',
//                 hour12: false,
//               })
//             : '-'}
//         </Text>
//       </Box>

//       {/* percentage section  */}
//       <Flex gap="4" mb="6" mt="8" wrap="wrap">
//         {[
//           {
//             bg: '#C8E6C9',
//             label: 'Total Number',
//             value: counts.total,
//             percentage: counts.total ? (counts.total / counts.total) * 100 : 0,
//             color: '#2F855A',
//           },
//           {
//             bg: '#AED581',
//             label: 'Total Sent',
//             value: counts.sent,
//             percentage: counts.total ? (counts.sent / counts.total) * 100 : 0,
//             color: '#43A047',
//           },
//           {
//             bg: '#EF9A9A',
//             label: 'Total Failed',
//             value: counts.failed,
//             percentage: counts.total ? (counts.failed / counts.total) * 100 : 0,
//             color: '#E53935',
//           },
//           {
//             bg: '#E6EE9C',
//             label: 'Delivery Receipt',
//             value: counts.delivered,
//             percentage: counts.total
//               ? (counts.delivered / counts.total) * 100
//               : 0,
//             color: '#F9A825',
//           },
//           {
//             bg: '#FFE082',
//             label: 'Read Receipt',
//             value: counts.read,
//             percentage: counts.total ? (counts.read / counts.total) * 100 : 0,
//             color: '#FB8C00',
//           },
//         ].map((item, i) => (
//           <Box
//             key={i}
//             bg={item.bg}
//             p="4"
//             borderRadius="xl"
//             boxShadow="md"
//             w={{ base: '100%', md: '19%' }}
//             h="100px"
//           >
//             <Flex align="center" gap="5">
//               <Box w="60px" h="60px">
//                 <CircularProgressbar
//                   value={item.percentage}
//                   text={`${Math.round(item.percentage)}%`}
//                   styles={buildStyles({
//                     textSize: '28px',
//                     pathColor: item.color,
//                     textColor: '#333',
//                     trailColor: '#eee',
//                   })}
//                 />
//               </Box>
//               <Box>
//                 <Text fontSize="2xl" fontWeight="bold" color={item.color}>
//                   {item.value}
//                 </Text>
//                 <Text fontSize="sm" color="#555">
//                   {item.label}
//                 </Text>
//               </Box>
//             </Flex>
//           </Box>
//         ))}
//       </Flex>

//       {/* campaign message section  */}
//       <Flex gap="6" flexWrap="wrap" mt="10">
//         {[
//           { title: apiSetupData, subtitle: 'Owner Name' },
//           { title: 'Delivered', subtitle: 'Status' },
//           { title: 'OfficialAPI', subtitle: 'Channel' },
//         ].map((item, index) => (
//           <Box
//             key={index}
//             bg="#f1f3f4"
//             p="6"
//             borderRadius="2xl"
//             boxShadow="md"
//             w={{ base: '100%', sm: '250px', md: '32%' }}
//             h="100px"
//             _hover={{
//               boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
//               transition: 'all 0.2s ease-in-out',
//             }}
//           >
//             <Text fontSize="lg" color="#1C1C1C" fontWeight="bold">
//               {item.title}
//             </Text>
//             <Text fontSize="sm" color="#4F4F4F">
//               {item.subtitle}
//             </Text>
//           </Box>
//         ))}
//       </Flex>

//       <Box mt="6" mb="5" px="6">
//         <Text fontSize="md" color="#666">
//           <Text as="span" fontWeight="bold">
//             Note:{' '}
//           </Text>
//           Delivery Report and Read Receipt data updates every 30 mins.
//         </Text>
//       </Box>

//       {/* campaign message section  */}
//       <Box bg="#F9FAFB" p="6" borderRadius="2xl" boxShadow="md">
//         <Text fontSize="lg" color="#333" fontWeight="bold" mb="2">
//           Campaign Message:
//         </Text>
//         <Text fontSize="md" color="#222" whiteSpace="pre-wrap" mb="6">
//           {Array.isArray(reportData[0]?.message)
//             ? reportData[0]?.message.find((m) => m.type === 'BODY')?.text
//             : '-'}
//         </Text>
//         <Text fontSize="md" color="#444" mt="3">
//           <Text as="span" fontWeight="bold">
//             From Number:{' '}
//           </Text>
//           917575888326
//         </Text>
//       </Box>

//       <Box bg="#F7F9FB" p="6" borderRadius="2xl" boxShadow="md" mt="6">
//         <Box borderBottom="1px solid #e2e8f0" mb="4" pb="5">
//           <Text fontSize="xl" color="#2D3748" fontWeight="bold">
//             Campaign Contacts
//           </Text>
//         </Box>

//         <Flex justifyContent="space-between" flexWrap="wrap" mb="4" gap="4">
//           <Flex alignItems="center" gap="2">
//             <Text fontSize="sm" fontWeight="medium" color="#2D3748">
//               Show
//             </Text>
//             <Select w="80px" size="sm" bg="white">
//               {[10, 20, 50, 100, 250].map((n) => (
//                 <option key={n}>{n}</option>
//               ))}
//             </Select>
//             <Text fontSize="sm" fontWeight="medium" color="#2D3748">
//               entries
//             </Text>
//           </Flex>

//           <Flex alignItems="center" gap="2">
//             <Text fontSize="sm" fontWeight="medium" color="#2D3748">
//               Search:
//             </Text>
//             <Input w={{ base: '100%', sm: '200px' }} size="sm" bg="white" />
//           </Flex>
//         </Flex>

//         <TableContainer>
//           <Table variant="simple" size="sm">
//             <Thead>
//               <Tr>
//                 <Th fontSize="xs" color="#03367F">
//                   Date
//                 </Th>
//                 <Th fontSize="xs" color="#03367F">
//                   Name
//                 </Th>
//                 <Th fontSize="xs" color="#03367F">
//                   Mobile
//                 </Th>
//                 <Th fontSize="xs" color="#03367F">
//                   Message
//                 </Th>
//                 <Th fontSize="xs" color="#03367F">
//                   Status
//                 </Th>
//                 <Th fontSize="xs" color="#03367F">
//                   Delivery Date
//                 </Th>
//                 <Th fontSize="xs" color="#03367F">
//                   WA Status
//                 </Th>
//                 <Th fontSize="xs" color="#03367F">
//                   WA Status Date
//                 </Th>
//               </Tr>
//             </Thead>
//             <Tbody>
//               {reportData?.[0]?.logs?.map((log, idx) => (
//                 <Tr key={idx} _hover={{ bg: '#EDF2F7' }}>
//                   <Td>
//                     {new Date(log.date).toLocaleString('en-GB', {
//                       day: '2-digit',
//                       month: 'short',
//                       year: 'numeric',
//                       hour: '2-digit',
//                       minute: '2-digit',
//                       hour12: false,
//                     })}
//                   </Td>
//                   <Td>{log.fullName || '-'}</Td>
//                   <Td>{log.contact}</Td>
//                   <Td>
//                     <Popover trigger="hover" placement="top" isLazy>
//                       <PopoverTrigger>
//                         <Text
//                           fontWeight="500"
//                           color={
//                             ['blue.800', 'purple.900', 'gray.800'][idx % 3]
//                           }
//                           cursor="pointer"
//                           _hover={{ textDecoration: 'underline' }}
//                           fontSize="s"
//                           maxW="150px"
//                           isTruncated
//                         >
//                           {reportData[0]?.message
//                             ?.find((m) => m.type === 'BODY')
//                             ?.text?.slice(0, 40) || '-'}
//                           ...
//                         </Text>
//                       </PopoverTrigger>
//                       <PopoverContent
//                         minW="200px"
//                         maxW="300px"
//                         bg="#f0f0f0"
//                         boxShadow="lg"
//                         borderRadius="md"
//                         zIndex={10}
//                         py="3"
//                         px="4"
//                       >
//                         <PopoverArrow bg="#f0f0f0" />
//                         <PopoverBody
//                           whiteSpace="pre-wrap"
//                           color="#333"
//                           fontSize="sm"
//                           p="0"
//                         >
//                           {reportData[0]?.message?.find(
//                             (m) => m.type === 'BODY',
//                           )?.text || '-'}
//                         </PopoverBody>
//                       </PopoverContent>
//                     </Popover>
//                   </Td>

//                   <Td>
//                     <Box
//                       as="span"
//                       px="2"
//                       py="1"
//                       bg={log.status === 'Failed' ? '#E74C3C' : '#25D366'}
//                       color="white"
//                       fontWeight="semibold"
//                       borderRadius="md"
//                       fontSize="xs"
//                     >
//                       {log.status || 'N/A'}
//                     </Box>
//                   </Td>
//                   <Td>
//                     {new Date(log.date).toLocaleString('en-GB', {
//                       day: '2-digit',
//                       month: 'short',
//                       year: 'numeric',
//                       hour: '2-digit',
//                       minute: '2-digit',
//                       hour12: false,
//                     })}
//                   </Td>
//                   <Td>
//                     <Box
//                       as="span"
//                       px="2"
//                       py="1"
//                       bg={
//                         log.whatsappStatus === 'read'
//                           ? '#3498DB' // blue
//                           : log.whatsappStatus === 'delivered'
//                           ? '#95A5A6' // gray
//                           : '#E74C3C' // red (default)
//                       }
//                       color="white"
//                       fontWeight="semibold"
//                       borderRadius="md"
//                       fontSize="xs"
//                     >
//                       {log.whatsappStatus || 'N/A'}
//                     </Box>
//                   </Td>

//                   <Td>
//                     {new Date(log.whatsappStatusDate).toLocaleString('en-GB', {
//                       day: '2-digit',
//                       month: 'short',
//                       year: 'numeric',
//                       hour: '2-digit',
//                       minute: '2-digit',
//                       hour12: false,
//                     })}
//                   </Td>
//                 </Tr>
//               ))}
//             </Tbody>
//           </Table>
//         </TableContainer>
//       </Box>
//     </Box>
//   );
// };

// export default ViewReport;

import {
  Box,
  Flex,
  Text,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  TableContainer,
  Input,
  Select,
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverArrow,
  PopoverBody,
  Button,
} from '@chakra-ui/react';
import axios from 'axios';
import { BASEURL } from 'baseUrl';
import React, { useState, useEffect } from 'react';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import { useSpring, animated } from 'react-spring';
import { getApiSetup } from '../../../../../../redux/actions/apiSetup.action';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';

const ViewReport = () => {
  const { id: campaignId } = useParams();
  const navigate = useNavigate();
  const [reportData, setReportData] = useState([]);
  const [counts, setCounts] = useState({
    total: 0,
    sent: 0,
    failed: 0,
    delivered: 0,
    read: 0,
    whatsappFailed: 0,
  });
  const [ownerName, setOwnerName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const apiSetup = useSelector((state) => state.apiSetup);
  const apiSetupData = apiSetup?.getApiSetup?.data?.name;
  const dispatch = useDispatch();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const fetchReport = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(
          `${BASEURL}/campaigns/${campaignId}/report`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );
        setReportData(response.data?.data || []);
        setCounts(response.data?.counts || {
          total: 0,
          sent: 0,
          failed: 0,
          delivered: 0,
          read: 0,
          whatsappFailed: 0,
        });
      } catch (error) {
        console.error('Error fetching report:', error);
      }
    };

    if (campaignId) {
      fetchReport();
      dispatch(getApiSetup());
    }
  }, [campaignId, dispatch]);

  useEffect(() => {
    if (apiSetupData) {
      setOwnerName(apiSetupData);
    }
  }, [apiSetupData]);

  // Filter logs based on searchQuery
  const filteredLogs = reportData[0]?.logs?.filter((log) => {
    const searchRegex = new RegExp(searchQuery, 'i');
    return (
      searchRegex.test(log.fullName || '') ||
      searchRegex.test(log.contact || '') ||
      searchRegex.test(log.status || '') ||
      searchRegex.test(log.whatsappStatus || '')
    );
  }) || [];

  // Calculate pagination
  const totalLogs = filteredLogs.length;
  const totalPages = Math.ceil(totalLogs / limit);
  const paginatedLogs = filteredLogs.slice((page - 1) * limit, page * limit);

  // Handle page change
  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  };

  // Handle limit change
  const handleLimitChange = (e) => {
    setLimit(parseInt(e.target.value, 10));
    setPage(1); // Reset to first page when limit changes
  };

  // Handle search input
  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setPage(1); // Reset to first page when search changes
  };

  return (
    <Box minHeight="100vh" p="6" mt="12">
      <Box mb="4">
        <Text fontSize="lg">
          <Text as="span" fontWeight="bold">
            Campaign Name:{' '}
          </Text>
          {reportData[0]?.campaignName || '-'}
        </Text>
        <Text fontSize="sm" color="#4F4F4F">
          <Text as="span">Sent on </Text>
          {reportData[0]?.date
            ? new Date(reportData[0].date).toLocaleString('en-GB', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                hour12: false,
              })
            : '-'}
        </Text>
      </Box>

      {/* Percentage section */}
      <Flex gap="4" mb="6" mt="8" wrap="wrap">
        {[
          {
            bg: '#C8E6C9',
            label: 'Total Number',
            value: counts.total,
            percentage: counts.total ? (counts.total / counts.total) * 100 : 0,
            color: '#2F855A',
          },
          {
            bg: '#AED581',
            label: 'Total Sent',
            value: counts.sent,
            percentage: counts.total ? (counts.sent / counts.total) * 100 : 0,
            color: '#43A047',
          },
          {
            bg: '#EF9A9A',
            label: 'Total Failed',
            value: counts.failed,
            percentage: counts.total ? (counts.failed / counts.total) * 100 : 0,
            color: '#E53935',
          },
          {
            bg: '#E6EE9C',
            label: 'Delivery Receipt',
            value: counts.delivered,
            percentage: counts.total ? (counts.delivered / counts.total) * 100 : 0,
            color: '#F9A825',
          },
          {
            bg: '#FFE082',
            label: 'Read Receipt',
            value: counts.read,
            percentage: counts.total ? (counts.read / counts.total) * 100 : 0,
            color: '#FB8C00',
          },
          {
            bg: '#FFCCCB',
            label: 'WhatsApp Failed',
            value: counts.whatsappFailed,
            percentage: counts.total ? (counts.whatsappFailed / counts.total) * 100 : 0,
            color: '#C0392B',
          },
        ].map((item, i) => (
          <Box
            key={i}
            bg={item.bg}
            p="4"
            borderRadius="xl"
            boxShadow="md"
            w={{ base: '100%', md: '19%' }}
            h="100px"
          >
            <Flex align="center" gap="5">
              <Box w="60px" h="60px">
                <CircularProgressbar
                  value={item.percentage}
                  text={`${Math.round(item.percentage)}%`}
                  styles={buildStyles({
                    textSize: '28px',
                    pathColor: item.color,
                    textColor: '#333',
                    trailColor: '#eee',
                  })}
                />
              </Box>
              <Box>
                <Text fontSize="2xl" fontWeight="bold" color={item.color}>
                  {item.value}
                </Text>
                <Text fontSize="sm" color="#555">
                  {item.label}
                </Text>
              </Box>
            </Flex>
          </Box>
        ))}
      </Flex>

      {/* Campaign message section */}
      <Flex gap="6" flexWrap="wrap" mt="10">
        {[
          { title: ownerName || 'N/A', subtitle: 'Owner Name' },
          { title: 'Delivered', subtitle: 'Status' },
          { title: 'OfficialAPI', subtitle: 'Channel' },
        ].map((item, index) => (
          <Box
            key={index}
            bg="#f1f3f4"
            p="6"
            borderRadius="2xl"
            boxShadow="md"
            w={{ base: '100%', sm: '250px', md: '32%' }}
            h="100px"
            _hover={{
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
              transition: 'all 0.2s ease-in-out',
            }}
          >
            <Text fontSize="lg" color="#1C1C1C" fontWeight="bold">
              {item.title}
            </Text>
            <Text fontSize="sm" color="#4F4F4F">
              {item.subtitle}
            </Text>
          </Box>
        ))}
      </Flex>

      <Box mt="6" mb="5" px="6">
        <Text fontSize="md" color="#666">
          <Text as="span" fontWeight="bold">
            Note:{' '}
          </Text>
          Delivery Report and Read Receipt data updates every 30 mins.
        </Text>
      </Box>

      {/* Campaign message section */}
      <Box bg="#F9FAFB" p="6" borderRadius="2xl" boxShadow="md">
        <Text fontSize="lg" color="#333" fontWeight="bold" mb="2">
          Campaign Message:
        </Text>
        <Text fontSize="md" color="#222" whiteSpace="pre-wrap" mb="6">
          {Array.isArray(reportData[0]?.message)
            ? reportData[0]?.message.find((m) => m.type === 'BODY')?.text
            : '-'}
        </Text>
        <Text fontSize="md" color="#444" mt="3">
          <Text as="span" fontWeight="bold">
            From Number:{' '}
          </Text>
          917575888326
        </Text>
      </Box>

      <Box bg="#F7F9FB" p="6" borderRadius="2xl" boxShadow="md" mt="6">
        <Box borderBottom="1px solid #e2e8f0" mb="4" pb="5">
          <Text fontSize="xl" color="#2D3748" fontWeight="bold">
            Campaign Contacts ({totalLogs})
          </Text>
        </Box>

        <Flex justifyContent="space-between" flexWrap="wrap" mb="4" gap="4">
          <Flex alignItems="center" gap="2">
            <Text fontSize="sm" fontWeight="medium" color="#2D3748">
              Show
            </Text>
            <Select
              w="80px"
              size="sm"
              bg="white"
              value={limit}
              onChange={handleLimitChange}
            >
              {[10, 20, 50, 100, 250].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </Select>
            <Text fontSize="sm" fontWeight="medium" color="#2D3748">
              entries
            </Text>
          </Flex>

          <Flex alignItems="center" gap="2">
            <Text fontSize="sm" fontWeight="medium" color="#2D3748">
              Search:
            </Text>
            <Input
              w={{ base: '100%', sm: '200px' }}
              size="sm"
              bg="white"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Search by name, mobile, or status"
            />
          </Flex>
        </Flex>

        <TableContainer>
          <Table variant="simple" size="sm">
            <Thead>
              <Tr>
                <Th fontSize="xs" color="#03367F">
                  Date
                </Th>
                <Th fontSize="xs" color="#03367F">
                  Name
                </Th>
                <Th fontSize="xs" color="#03367F">
                  Mobile
                </Th>
                <Th fontSize="xs" color="#03367F">
                  Message
                </Th>
                <Th fontSize="xs" color="#03367F">
                  Status
                </Th>
                <Th fontSize="xs" color="#03367F">
                  Delivery Date
                </Th>
                <Th fontSize="xs" color="#03367F">
                  WA Status
                </Th>
                <Th fontSize="xs" color="#03367F">
                  WA Status Date
                </Th>
              </Tr>
            </Thead>
            <Tbody>
              {paginatedLogs.length > 0 ? (
                paginatedLogs.map((log, idx) => (
                  <Tr key={idx} _hover={{ bg: '#EDF2F7' }}>
                    <Td>
                      {new Date(log.date).toLocaleString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: false,
                      })}
                    </Td>
                    <Td>{log.fullName || '-'}</Td>
                    <Td>{log.contact}</Td>
                    <Td>
                      <Popover trigger="hover" placement="top" isLazy>
                        <PopoverTrigger>
                          <Text
                            fontWeight="500"
                            color={
                              ['blue.800', 'purple.900', 'gray.800'][idx % 3]
                            }
                            cursor="pointer"
                            _hover={{ textDecoration: 'underline' }}
                            fontSize="s"
                            maxW="150px"
                            isTruncated
                          >
                            {reportData[0]?.message
                              ?.find((m) => m.type === 'BODY')
                              ?.text?.slice(0, 40) || '-'}
                            ...
                          </Text>
                        </PopoverTrigger>
                        <PopoverContent
                          minW="200px"
                          maxW="300px"
                          bg="#f0f0f0"
                          boxShadow="lg"
                          borderRadius="md"
                          zIndex={10}
                          py="3"
                          px="4"
                        >
                          <PopoverArrow bg="#f0f0f0" />
                          <PopoverBody
                            whiteSpace="pre-wrap"
                            color="#333"
                            fontSize="sm"
                            p="0"
                          >
                            {reportData[0]?.message?.find(
                              (m) => m.type === 'BODY',
                            )?.text || '-'}
                          </PopoverBody>
                        </PopoverContent>
                      </Popover>
                    </Td>
                    <Td>
                      <Box
                        as="span"
                        px="2"
                        py="1"
                        bg={log.status === 'Failed' ? '#E74C3C' : '#25D366'}
                        color="white"
                        fontWeight="semibold"
                        borderRadius="md"
                        fontSize="xs"
                      >
                        {log.status || 'N/A'}
                      </Box>
                    </Td>
                    <Td>
                      {new Date(log.date).toLocaleString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: false,
                      })}
                    </Td>
                    <Td>
                      <Box
                        as="span"
                        px="2"
                        py="1"
                        bg={
                          log.whatsappStatus === 'read'
                            ? '#3498DB' // blue
                            : log.whatsappStatus === 'delivered'
                            ? '#95A5A6' // gray
                            : '#E74C3C' // red (default)
                        }
                        color="white"
                        fontWeight="semibold"
                        borderRadius="md"
                        fontSize="xs"
                      >
                        {log.whatsappStatus || 'N/A'}
                      </Box>
                    </Td>
                    <Td>
                      {new Date(log.whatsappStatusDate).toLocaleString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: false,
                      })}
                    </Td>
                  </Tr>
                ))
              ) : (
                <Tr>
                  <Td colSpan={8} textAlign="center" color="gray.500">
                    No matching logs found.
                  </Td>
                </Tr>
              )}
            </Tbody>
          </Table>
        </TableContainer>

        {/* Pagination Controls */}
        {totalLogs > 0 && (
          <Flex justifyContent="space-between" alignItems="center" mt="4" flexWrap="wrap" gap="4">
            <Text fontSize="sm" color="#2D3748">
              Showing {paginatedLogs.length} of {totalLogs} entries
            </Text>
            <Flex gap="2">
              <Button
                size="sm"
                onClick={() => handlePageChange(page - 1)}
                isDisabled={page === 1}
                bg="#2D3748"
                color="white"
                _hover={{ bg: '#4A5568' }}
              >
                Previous
              </Button>
              <Text fontSize="sm" alignSelf="center" color="#2D3748">
                Page {page} of {totalPages}
              </Text>
              <Button
                size="sm"
                onClick={() => handlePageChange(page + 1)}
                isDisabled={page === totalPages}
                bg="#2D3748"
                color="white"
                _hover={{ bg: '#4A5568' }}
              >
                Next
              </Button>
            </Flex>
          </Flex>
        )}
      </Box>
    </Box>
  );
};

export default ViewReport;
