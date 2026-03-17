import React, { useEffect } from 'react';
import {
  Box,
  Text,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  TableContainer,
  Button,
  Icon,
  Flex,
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverArrow,
  PopoverBody,
} from '@chakra-ui/react';
import { FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import { FiUsers, FiSend, FiAlertTriangle } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getCampaign } from '../../../../../redux/actions/campaign.action';

const Campaigns = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const campaignList = useSelector(
    (state) => state.campaign.getAllCampaign || [],
  );
  // console.log(campaignList);

  useEffect(() => {
    dispatch(getCampaign());
  }, [dispatch]);

  return (
    <Box p="6" mt="12" bg="#f9f9f9" minHeight="100vh">
      <Flex justify="end" align="center" mb="4" mt="1">
        <Button
          bg="#2ecc71"
          color="white"
          _hover={{ bg: '#27ae60' }}
          onClick={() => navigate('/master/CreateCampaign')}
        >
          + Create New Campaigns
        </Button>
      </Flex>

      <TableContainer bg="white" p="4" borderRadius="md" boxShadow="sm">
        <Table variant="simple" size="md">
          <Thead bg="#03367f">
            <Tr>
              <Th ml="5" fontSize="md" color="white">
                Campaigns name
              </Th>
              <Th ml="5" fontSize="md" color="white">
                Created date
              </Th>
              <Th ml="5" fontSize="md" color="white">
                Status
              </Th>
              <Th ml="5" fontSize="md" color="white">
                Contacts
              </Th>
              <Th ml="5" fontSize="md" color="white">
                Create By
              </Th>
              <Th ml="5" fontSize="md" color="white">
                Sent
              </Th>
              <Th ml="5" fontSize="md" color="white">
                Failed
              </Th>
            </Tr>
          </Thead>

          <Tbody>
            {campaignList.map((campaign, index) => (
              <Tr key={index} _hover={{ bgColor: '#edf2f7' }}>
                <Td>
                  <Text
                    fontWeight="bold"
                    color={
                      index % 2 === 0
                        ? '#2ecc71'
                        : index % 3 === 0
                        ? '#9b59b6'
                        : '#333'
                    }
                  >
                    {campaign.name}
                  </Text>

                  {(() => {
                    const bodyText = Array.isArray(campaign.message)
                      ? campaign.message.find((m) => m.type === 'BODY')?.text
                      : null;

                    if (!bodyText) {
                      return (
                        <Text fontWeight="bold" color="gray.500">
                          No message
                        </Text>
                      );
                    }

                    return (
                      <Popover trigger="hover" placement="top" isLazy>
                        <PopoverTrigger>
                          <Text
                            fontWeight="normal"
                            color="cyan.800"
                            cursor="pointer"
                            _hover={{ textDecoration: 'underline' }}
                          >
                            {bodyText.length > 40
                              ? bodyText.slice(0, 40) + '...'
                              : bodyText}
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
                            {bodyText}
                          </PopoverBody>
                        </PopoverContent>
                      </Popover>
                    );
                  })()}

                  {/* Description */}
                  <Text fontSize="sm" color="#666" noOfLines={1}>
                    {campaign.description}
                  </Text>
                </Td>

                {/* Date */}
                <Td>
                  {campaign.createdAt
                    ? new Date(campaign.createdAt).toLocaleString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: false,
                      })
                    : ''}
                </Td>

                {/* Status */}
                <Td>
                  <Flex
                    align="center"
                    color={campaign.status === 'failed' ? '#e74c3c' : '#2ecc71'}
                  >
                    <Icon
                      as={
                        campaign.status === 'failed'
                          ? FaTimesCircle
                          : FaCheckCircle
                      }
                      mr="1"
                    />
                    {campaign.status || 'N/A'}
                  </Flex>
                </Td>

                {/* Contacts */}
                <Td>
                  <Flex align="center" gap="1" color="gray.600">
                    <FiUsers boxSize={3} />
                    {campaign.contactGroup?.length || '0'}
                  </Flex>
                </Td>
                {/* Create By */}
                <Td>{campaign.campaign_created_by?.name || 'N/A'}</Td>
                {/* Sent */}
                <Td>
                  <Flex align="center" gap="1" color="gray.600">
                    <FiSend boxSize={3} />
                    {campaign.sentCount || '0'}
                  </Flex>
                </Td>

                {/* Failed */}
                <Td>
                  <Flex align="center" gap="1" color="red.400">
                    <FiAlertTriangle boxSize={3} />
                    {campaign.failedCount || '0'} Failed
                  </Flex>
                </Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      </TableContainer>

      <Flex justify="center" mt="4">
        <Button bg="#2ecc71" color="white" _hover={{ bg: '#27ae60' }} px="8">
          View All
        </Button>
      </Flex>
    </Box>
  );
};

export default Campaigns;
