import React, { useState } from 'react';
import {
  Box, Flex, Text, Tabs, TabList, Tab, TabPanels, Button,
  Input, Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Select
} from '@chakra-ui/react';
import { FaRegTrashAlt } from 'react-icons/fa';
import { useDispatch, useSelector } from 'react-redux';
import { bulkImport, getAllExportContacts, multiDeleteContact } from '../../../../../redux/actions/contact.action';
import UpdateGroupDrawer from './utils/UpdateGroupDrawer';
import AddGroupDrawer from './utils/AddGroupDrawer';
import UpdateContactModal from './utils/UpdateContactModal';
import AddContactModal from './utils/AddContactModal';
import ContactList from './ContactList';
import GroupList from './GroupList';
import { toast } from 'react-toastify';
import * as XLSX from 'xlsx';
import { addBulkContactToGroup } from '../../../../../redux/actions/group.action';

const ContactManagement = () => {
  const [tabIndex, setTabIndex] = useState(0);
  const [selectedContacts, setSelectedContacts] = useState([]);
  const [allContacts, setAllContact] = useState([]);

  const [showAddContactModal, setShowAddContactModal] = useState(false);
  const [showUpdateContactModal, setShowUpdateContactModal] = useState(false);
  const [updateContact, setUpdateContact] = useState(null);
  const [isAddGroupDrawerOpen, setIsAddGroupDrawerOpen] = useState(false);
  const [isUpdateGroupDrawerOpen, setIsUpdateGroupDrawerOpen] = useState(false);
  const [updateGroup, setUpdateGroup] = useState(null);
  const [contactParams, setContactParams] = useState({ page: 1, limit: 10, search: '' });
  const [groupParams, setGroupParams] = useState({ page: 1, limit: 10, search: '' });
  // const [parsedContacts, setParsedContacts] = useState([]);
  const [isGroupSelectOpen, setIsGroupSelectOpen] = useState(false);
  const [selectedGroupId, setSelectedGroupId] = useState('');
  const [uploadedFile, setUploadedFile] = useState(null);
  const dispatch = useDispatch();
  const groups = useSelector((state) => state.group?.getAllGroupDropdown?.data || []);


  const handleSelectContact = (id) => {
    setSelectedContacts((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = (e, contacts) => {
    if (e.target.checked) {
      setSelectedContacts(contacts.map((contact) => contact._id));
    } else {
      setSelectedContacts([]);
    }
  };

  const handleMultiDelete = () => {
    if (selectedContacts.length === 0) return;

    dispatch(multiDeleteContact({ contactIds: selectedContacts }, contactParams))

  };

  const handleOpenUpdateContactModal = (contact) => {
    setUpdateContact(contact);
    setShowUpdateContactModal(true);
  };

  const handleOpenUpdateGroupDrawer = (group) => {
    setUpdateGroup(group);
    setIsUpdateGroupDrawerOpen(true);
  };


  const handleExportContacts = async () => {
    try {
      let exportData = [];

      if (selectedContacts?.length > 0) {
        exportData = selectedContacts.map((id) => {
          const contact = allContacts.find((c) => c._id === id);
          return {
            Name: contact?.fname + " " + contact?.lname || '',
            Email: contact?.email || '',
            PhoneNumber: contact?.phoneNumber || '',
            Subscribed: contact?.isSubscribed ? 'Yes' : 'No',
          };
        });
      } else {

        const { search, subscribed } = contactParams;
        const res = await dispatch(getAllExportContacts({ search, subscribed }));
        const data = res?.data?.data || [];        

        if (!data?.length) {
          toast.warn('No contacts found to export.');
          return;
        }

        exportData = data?.map((contact) => ({
          Name: contact?.fname + " " + contact?.lname || '',
          Phone: contact?.phoneNumber || '',
          Email: contact?.email || '',
          Subscribed: contact?.isSubscribed ? 'Yes' : 'No',
        }));
      }

      if (!exportData.length) {
        toast.warn('No contacts selected or available to export.');
        return;
      }

      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Contacts');

      const filename =
        selectedContacts.length > 0
          ? `Selected_Contacts_${selectedContacts?.length}.xlsx`
          : 'All_Contacts.xlsx';

      XLSX.writeFile(workbook, filename);
      toast.success('Contacts exported successfully.');
      setSelectedContacts([]);

    } catch (error) {
      toast.error('Failed to export contacts.');
      console.error(error);
    }
  };

  const fileInputRef = React.useRef(null);
  const handleBulkExcelUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadedFile(file);
    setIsGroupSelectOpen(true);

    e.target.value = null;
  };

  const handleConfirmImport = async () => {
    if (!uploadedFile) return;

    try {
      await dispatch(bulkImport(uploadedFile, selectedGroupId, contactParams));
      setSelectedGroupId('');
      setUploadedFile(null);
      setIsGroupSelectOpen(false);
      setContactParams({ ...contactParams });
    } catch (err) {
      console.error("❌ Bulk Import Failed:", err);
      toast.error("Failed to import contacts.");
    }
  };
  const handleDownloadSample = () => {
    const sampleData = [
      {
        "firstName": 'User',
        "lastName": "User",
        "email": 'john@example.com',
        "phoneNumber": '91XXXXXXXXXX',

      },
      {
        "firstName": 'User',
        "lastName": "User",
        "email": 'john@example.com',
        "phoneNumber": '91XXXXXXXXXX',
      },
    ];
    const worksheet = XLSX.utils.json_to_sheet(sampleData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sample');

    XLSX.writeFile(workbook, 'Sample_Contacts.xlsx');
  };


  return (
    <Box p="6" mt="12" bg="#f9f9f9" minHeight="100vh">
      <Flex justify="flex-end" mb="4" mt="5" gap="2" wrap="wrap">
        {tabIndex === 0 && selectedContacts?.length > 0 && (
          <Button colorScheme="red" onClick={handleMultiDelete} gap="2">
            <FaRegTrashAlt size="12" /> Delete
          </Button>
        )}

        <Input
          type="file"
          accept=".xlsx, .xls"
          display="none"
          ref={fileInputRef}
          onChange={handleBulkExcelUpload}
        />
        {tabIndex === 0 && (
          <Button
            bg="blue"
            color="white"
            _hover={{ bg: "blue" }}
            onClick={() => fileInputRef.current.click()}
          >
            Add Bulk Contact
          </Button>
        )}


        {tabIndex === 0 && (
          <Button bg="#e74c3c" color="white" _hover={{ bg: "#e74c3c" }} onClick={handleExportContacts}>
            Export Contacts
          </Button>
        )}

        {tabIndex === 0 ? (
          <Box textAlign="right">
            <Button
              bg="#2ecc71"
              color="white"
              _hover={{ bg: "#27ae60" }}
              onClick={() => setShowAddContactModal(true)}
            >
              + Add Contact
            </Button>
            <Text
              mt={1}
              fontSize="14px"
              color="#1a202c"
              textDecoration="underline"
              cursor="pointer"
              onClick={handleDownloadSample}
            >
              Download Sample File
            </Text>
          </Box>
        ) : (
          <Button bg="#2ecc71" color="white" onClick={() => setIsAddGroupDrawerOpen(true)}>
            + Add Group
          </Button>
        )}

        {tabIndex === 0 && selectedContacts?.length > 0 && (
          <Button bg="#2ecc71" color="white" onClick={() => setIsAddGroupDrawerOpen(true)}>
            + Add Group
          </Button>
        )}
      </Flex>

      <Tabs index={tabIndex} onChange={setTabIndex} mb="4">
        <TabList>
          <Tab _selected={{ color: '#03367F', borderBottom: '2px solid #03367F' }}>All Contacts</Tab>
          <Tab _selected={{ color: '#03367F', borderBottom: '2px solid #03367F' }}>Groups</Tab>
        </TabList>
        <TabPanels pt="4">
          <ContactList
            selectedContacts={selectedContacts}
            setSelectedContacts={setSelectedContacts}
            onSelectContact={handleSelectContact}
            onSelectAll={handleSelectAll}
            onOpenUpdateModal={handleOpenUpdateContactModal}
            setContactParams={setContactParams}
            setAllContact={setAllContact}
          />
          <GroupList onOpenUpdateDrawer={handleOpenUpdateGroupDrawer} setGroupParams={setGroupParams} />
        </TabPanels>
      </Tabs>
      <Modal isOpen={isGroupSelectOpen} onClose={() => setIsGroupSelectOpen(false)} size="md">
        <ModalOverlay />
        <ModalContent bg="white">
          <ModalHeader>Add All Contacts to a Group?</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Text mb="2">Choose a group to add all imported contacts (optional):</Text>
            <Select placeholder="No group (just import)" value={selectedGroupId} onChange={(e) => setSelectedGroupId(e.target.value)}>
              {groups.map(group => (
                <option key={group._id} value={group._id}>{group.name}</option>
              ))}
            </Select>
          </ModalBody>
          <ModalFooter>
            <Button colorScheme="green" mr={3} onClick={handleConfirmImport}>
              Import Contacts
            </Button>
            <Button variant="ghost" onClick={() => setIsGroupSelectOpen(false)}>Cancel</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <AddContactModal
        show={showAddContactModal}
        onHide={() => setShowAddContactModal(false)}
        params={contactParams}
      />
      <UpdateContactModal
        show={showUpdateContactModal}
        onHide={() => setShowUpdateContactModal(false)}
        contact={updateContact}
        params={contactParams}
        setSelectedContacts={setSelectedContacts}
      />
      <AddGroupDrawer
        isOpen={isAddGroupDrawerOpen}
        onClose={() => setIsAddGroupDrawerOpen(false)}
        selectedContacts={selectedContacts}
        params={tabIndex === 0 ? contactParams : groupParams}
        onGroupAdded={() => setSelectedContacts([])}
      />
      <UpdateGroupDrawer
        isOpen={isUpdateGroupDrawerOpen}
        onClose={() => setIsUpdateGroupDrawerOpen(false)}
        group={updateGroup}
        params={groupParams}
      />
    </Box>
  );
};

export default ContactManagement;
