import { useState, useEffect } from 'react';
import axios from 'axios';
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
  Icon,
  Button,
  Badge,
  SimpleGrid,
} from '@chakra-ui/react';
import { FaEnvelope, FaUsers, FaCheckCircle, FaRegEye } from 'react-icons/fa';
import { useDispatch, useSelector } from 'react-redux';
import { getCampaign } from '../../../../../redux/actions/campaign.action';
import { BASEURL } from 'baseUrl';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const campaignList = useSelector((state) => state.campaign.getAllCampaign || []);

  const [dashboardSummary, setDashboardSummary] = useState({
    totalSubscibedContacts: 0,
    totalUnsubscibedContacts: 0,
    totalCampaigns: 0,
    summary: {}
  });

  useEffect(() => {
    dispatch(getCampaign());

    const fetchSummary = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(`${BASEURL}/campaigns/dashboard/summary`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          }
        });
        if (response.data.success) {
          setDashboardSummary(response.data.counts);
        }
      } catch (err) {
        console.error("Error fetching dashboard summary:", err);
      }
    };

    fetchSummary();
  }, [dispatch]);

  const summaryCards = [
    {
      label: 'Subscribed Contacts',
      value: dashboardSummary.totalSubscibedContacts,
      icon: FaUsers,
      bg: '#D4EDDA',
      iconColor: 'green.600',
    },
    {
      label: 'Unsubscribed Contacts',
      value: dashboardSummary.totalUnsubscibedContacts,
      icon: FaUsers,
      bg: '#F8D7DA',
      iconColor: 'red.500',
    },
    {
      label: 'Campaigns',
      value: dashboardSummary.totalCampaigns,
      icon: FaEnvelope,
      bg: '#FFF3CD',
      iconColor: 'orange.400',
    },
    {
      label: 'WhatsApp Sent',
      value: dashboardSummary?.summary?.sent || 0,
      icon: FaCheckCircle,
      bg: '#D1ECF1',
      iconColor: 'blue.500',
    },
  ];

  return (
    <Box p={6} bg="gray.50" minH="100vh" mt="20">
      <Text fontSize="2xl" fontWeight="bold" mb={4}>Dashboard Overview</Text>

      <SimpleGrid columns={{ base: 1, sm: 2, md: 4 }} spacing={5} mb={8}>
        {summaryCards.map((card, i) => (
          <Box
            key={i}
            bg={card.bg}
            p={5}
            borderRadius="xl"
            boxShadow="md"
            transition="all 0.2s"
            _hover={{ boxShadow: 'lg' }}
          >
            <Flex align="center" gap={4}>
              <Icon as={card.icon} boxSize={7} color={card.iconColor} />
              <Box>
                <Text fontSize="sm" color="gray.700" fontWeight="medium">{card.label}</Text>
                <Text fontSize="2xl" fontWeight="bold" color="gray.900">{card.value}</Text>
              </Box>
            </Flex>
          </Box>
        ))}
      </SimpleGrid>

      <Box bg="white" p={6} borderRadius="xl" boxShadow="md">
        <Text fontSize="xl" fontWeight="bold" color="#1a202c" mb={4}>Recent Campaigns</Text>
        <TableContainer mt="5">
          <Table variant="simple" size="sm">
            <Thead bg="#03367f">
              <Tr>
                <Th color="white" fontSize="md">Name</Th>
                <Th color="white" fontSize="md">Date</Th>
                <Th color="white" fontSize="md">From</Th>
                <Th color="white" fontSize="md">Status</Th>
                <Th color="white" fontSize="md">Contacts</Th>
                <Th color="white" fontSize="md">Create By</Th>
                <Th color="white" fontSize="md">Sent</Th>
                <Th color="white" fontSize="md">Failed</Th>
                <Th color="white" fontSize="md">Report</Th>
              </Tr>
            </Thead>
            <Tbody>
              {campaignList.map((campaign, index) => (
                <Tr key={index} _hover={{ bg: 'gray.50' }}>
                  {
                    campaign.status === 'scheduled' || campaign.scheduledAt ? (
                      <Td>{campaign.name + " ( " + new Date(campaign.scheduledAt).toLocaleString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: false,
                        timeZone: 'Asia/Kolkata'
                      }) + " ) "}</Td>
                    ) : <Td>{campaign.name}</Td>
                  }
                  <Td>{new Date(campaign.createdAt).toLocaleString('en-GB', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: false
                  })}</Td>
                  <Td>{campaign.fromNumberId || 'N/A'}</Td>
                  <Td>
                    <Badge
                      colorScheme={
                        campaign.status === 'completed'
                          ? 'green'
                          : campaign.status === 'failed'
                            ? 'red'
                            : 'gray'
                      }
                      variant="subtle"
                      fontSize="0.75rem"
                      borderRadius="full"
                      px={2}
                    >
                      {campaign.status}
                    </Badge>
                  </Td>
                  <Td>{campaign.contactGroup?.length || 0}</Td>
                  <Td>{campaign.campaign_created_by?.name || 'N/A'}</Td>
                  <Td>{campaign.sentCount || 0}</Td>
                  <Td color="red.500" fontWeight="medium">
                    {campaign.failedCount || 0}
                  </Td>
                  <Td>
                    <Button
                      onClick={() => navigate(`/master/viewreport/${campaign._id}`)}
                      size="sm"
                      colorScheme="blue"
                      leftIcon={<FaRegEye />}
                    >
                      View
                    </Button>
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        </TableContainer>
      </Box>
    </Box>
  );
};

export default Dashboard;
