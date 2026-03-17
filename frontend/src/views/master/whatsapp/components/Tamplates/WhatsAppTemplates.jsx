import React, { useState, useEffect } from 'react';
import { Box, Text, Tabs, TabList, Tab, TabPanels, TabPanel, Flex, Button, Code } from '@chakra-ui/react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { getTemplates, deleteTemplate } from '../../../../../redux/actions/template.action';
import TemplateList from './TemplateList';

const WhatsAppTemplates = () => {
  const [tabIndex, setTabIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [templateToDelete, setTemplateToDelete] = useState(null);

  const dispatch = useDispatch();
  const templateState = useSelector((state) => state.template || {});
  const templates = templateState?.getTemplates?.data?.data || [];

  

  const approvedTemplates = templates.filter((t) => t.status === 'APPROVED');
  const rejectedTemplates = templates.filter((t) => t.status === 'REJECTED');
  const pendingTemplates = templates.filter((t) => t.status === 'PENDING');

  const confirmDelete = (templateName) => {
    setTemplateToDelete(templateName);
    setIsOpen(true);
  };

  const handleConfirmDelete = () => {
    dispatch(deleteTemplate(templateToDelete));
    // console.log(templateToDelete);
    
    setIsOpen(false);
  };

  useEffect(() => {
    dispatch(getTemplates());
  }, [dispatch]);

  return (
    <Box p="6" mt="12" bg="#f9f9f9" minHeight="100vh">
      <Flex justify="end" mt="1" align="center" mb="4">
        <Flex gap="2">
          <Button variant="outline">View in WhatsApp Panel</Button>
          <Link to="/master/create-template">
            <Button bg="#2ecc71" color="white" _hover={{ bg: '#27ae60' }}>+ Create New Template</Button>
          </Link>
        </Flex>
      </Flex>

      <Text fontSize="sm" color="#666" mb="4">
        Note: Once your template is approved it will be visible in the approved templates.
      </Text>

      {templates.length === 0 && (
        <Box bg="yellow.100" p="4" borderRadius="md" color="yellow.800" mb="4">
          No templates found. Click “+ Create New Template” to get started.
        </Box>
      )}

      <Tabs index={tabIndex} onChange={setTabIndex} mb="4">
        <TabList>
          <Tab _selected={{ color: '#2ecc71', borderBottom: '2px solid #2ecc71' }} mr="4">Approved Templates</Tab>
          <Tab _selected={{ color: '#2ecc71', borderBottom: '2px solid #2ecc71' }}>Pending Approval Templates</Tab>
          <Tab _selected={{ color: '#2ecc71', borderBottom: '2px solid #2ecc71' }}>Rejected Templates</Tab>

        </TabList>
        <TabPanels>
          <TabPanel p="0">
            {approvedTemplates.length === 0 ? (
              <Box bg="gray.100" p="4" borderRadius="md" color="gray.600">
                No approved templates available.
              </Box>
            ) : (
              <TemplateList
                templates={approvedTemplates}
                isOpen={isOpen}
                setIsOpen={setIsOpen}
                confirmDelete={confirmDelete}
                handleConfirmDelete={handleConfirmDelete}
                templateToDelete={templateToDelete}
                showDelete = {true}
                showRadio={false}
              />
            )}
          </TabPanel>

          <TabPanel p="0">
            {pendingTemplates.length === 0 ? (
              <Box bg="gray.100" p="4" borderRadius="md" color="gray.600">
                No pending templates awaiting approval.
              </Box>
            ) : (
              <TemplateList
                templates={pendingTemplates}
                isOpen={isOpen}
                setIsOpen={setIsOpen}
                confirmDelete={confirmDelete}
                handleConfirmDelete={handleConfirmDelete}
                templateToDelete={templateToDelete}
                showDelete = {true}
                showRadio={false}
              />
            )}
          </TabPanel>
          <TabPanel p="0">
            {rejectedTemplates.length === 0 ? (
              <Box bg="gray.100" p="4" borderRadius="md" color="gray.600">
                No rejected templates found.
              </Box>
            ) : (
              <TemplateList
                templates={rejectedTemplates}
                isOpen={isOpen}
                setIsOpen={setIsOpen}
                confirmDelete={confirmDelete}
                handleConfirmDelete={handleConfirmDelete}
                templateToDelete={templateToDelete}
                showDelete = {true}
                showRadio={false}
              />
            )}
          </TabPanel>

        </TabPanels>
      </Tabs>

     {templates.length > 0 && (
  <>
    <Text fontWeight="bold" mb="2">WhatsApp Template Complete Response</Text>
    <Box bg="#f9f9f9" p="4" borderRadius="2xl" maxHeight="220px" overflow="auto">
      <Code whiteSpace="pre-wrap" fontSize="sm" width="full" bg="white">
        {JSON.stringify(templates, null, 2)}
      </Code>
    </Box>
  </>
)}
    </Box>
  );
};

export default WhatsAppTemplates;
