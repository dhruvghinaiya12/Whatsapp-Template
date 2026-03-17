import {
  Box,
  Button,
  Checkbox,
  Flex,
  Input,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  Modal,
  Select,
  Table,
  TableContainer,
  TabPanel,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
  useDisclosure,
  Tooltip,
  IconButton
} from '@chakra-ui/react';
import {
  EmailIcon,
  EditIcon,
  BellIcon,
  DeleteIcon,
} from '@chakra-ui/icons';
import { useEffect, useState } from 'react';
import { BsThreeDotsVertical } from 'react-icons/bs';
import ReactPaginate from 'react-paginate';
import { useDispatch, useSelector } from 'react-redux';
import {
  unsubscribedContact,
  deleteContact,
  getAllContacts,
} from '../../../../../redux/actions/contact.action';
import DeleteConfirmModal from '../commonDeleteModal/DeleteConfirmModal';
import { toast } from 'react-toastify';
import TemplateSelectorModal from './utils/TemplateSelectorModal';
import { FaRegCommentDots } from 'react-icons/fa';

const ContactList = ({
  selectedContacts,
  onSelectContact,
  onSelectAll,
  onOpenUpdateModal,
  setContactParams,
  setAllContact,
  setSelectedContacts
}) => {
  const [search, setSearch] = useState('');
  const [entries, setEntries] = useState(10);
  const [currentPage, setCurrentPage] = useState(0);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [contactToDelete, setContactToDelete] = useState(null);
  const [subscriptionFilter, setSubscriptionFilter] = useState('contactType');
  const [selectedContactForCampaign, setSelectedContactForCampaign] = useState(null);

  const { isOpen, onOpen, onClose } = useDisclosure();
  const dispatch = useDispatch();

  const contactState = useSelector((state) => state.contact || {});
  const contacts = contactState?.getAllContacts?.data || [];
  console.log("contacts",contacts)
  const total = contactState?.getAllContacts?.totalCount || 0;
  const subscribed = contactState?.getAllContacts?.subscribedCounts || 0;
  const unsubscribed = contactState?.getAllContacts?.unsubscribedCounts || 0;


  useEffect(() => {
    dispatch(getAllContacts({ page: currentPage + 1, limit: entries, search }));
  }, [search, entries, currentPage, dispatch]);

  useEffect(() => {
    setContactParams({ page: currentPage + 1, limit: entries, search });
  }, [currentPage, entries, search, setContactParams]);

  useEffect(() => {
    if (Array.isArray(contacts)) {
      setAllContact(contacts);
    }
  }, [contacts, setAllContact]);

  useEffect(() => {
    let subscribedValue = null;
    if (subscriptionFilter === 'subscribed') subscribedValue = true;
    else if (subscriptionFilter === 'unsubscribed') subscribedValue = false;

    dispatch(getAllContacts({ page: currentPage + 1, limit: entries, search, subscribed: subscribedValue }));
    setContactParams({ page: currentPage + 1, limit: entries, search, subscribed: subscribedValue });
  }, [currentPage, entries, search, subscriptionFilter, dispatch, setContactParams]);

  useEffect(() => {
    setSelectedContacts((prev) =>
      prev.filter((id) => contacts.some((c) => c._id === id))
    );
  }, [contacts, setSelectedContacts]);

  const handlePageChange = ({ selected }) => setCurrentPage(selected);

  const handleDelete = (id) => {
    setContactToDelete(id);
    setShowDeleteModal(true);
  };

  const handleUnsubscribe = (id) =>
    dispatch(unsubscribedContact(id, {
      page: currentPage + 1,
      limit: entries,
      search,
      subscribed:
        subscriptionFilter === 'subscribed'
          ? true
          : subscriptionFilter === 'unsubscribed'
            ? false
            : '',
    }));

  const confirmDelete = () => {
    if (contactToDelete) {
      dispatch(deleteContact(contactToDelete, {
        page: currentPage + 1,
        limit: entries,
        search,
        subscribed:
          subscriptionFilter === 'subscribed'
            ? true
            : subscriptionFilter === 'unsubscribed'
              ? false
              : undefined,
      }))
        // .then(() => toast.success('The contact has been deleted successfully.'))
        // .catch(() => toast.error('Failed to delete the contact.'));
      setShowDeleteModal(false);
      setContactToDelete(null);
    }
  };
  

  return (
    <TabPanel p="0">
      <TemplateSelectorModal
        isOpen={isOpen}
        onClose={onClose}
        contact={selectedContactForCampaign}
      />

      <Flex mb="4" direction={{ base: 'column', md: 'row' }} gap="4" justify="space-between">
        <Text>
          <Text as="span" fontWeight="bold" mx="1">{total}</Text> Contacts.
          <Text as="span" fontWeight="bold" mx="1">{subscribed}</Text> Subscribed.
          <Text as="span" fontWeight="bold" mx="1">{unsubscribed}</Text> Unsubscribed.
        </Text>

        <Flex gap="3" flexWrap="wrap">
          <Select
            w={{ base: '100%', sm: '200px' }}
            value={subscriptionFilter}
            onChange={(e) => setSubscriptionFilter(e.target.value)}
          >
            <option value="contactType" disabled>Contact Type</option>
            <option value="all">All Contacts</option>
            <option value="subscribed">Subscribed</option>
            <option value="unsubscribed">Unsubscribed</option>
          </Select>
          <Input
            w={{ base: '100%', sm: '200px' }}
            placeholder="Search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select
            w={{ base: '100%', sm: '100px' }}
            value={entries}
            onChange={(e) => setEntries(Number(e.target.value))}
          >
            {[10, 20, 50, 100].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </Select>
        </Flex>
      </Flex>

      <TableContainer bg="white" p="4" borderRadius="md" boxShadow="sm">
        <Table size="sm">
          <Thead bg="#03367f"  >
            <Tr >
              <Th w="50px" textAlign="center" py="2" >
                <Checkbox
                  isChecked={selectedContacts?.length === contacts?.length && contacts?.length > 0}

                  isIndeterminate={
                    selectedContacts?.length > 0 &&
                    selectedContacts?.length < contacts?.length
                  }
                  onChange={(e) => onSelectAll(e, contacts)}
                />
              </Th>
              <Th fontSize="md"  color="white" minW="150px">Full Name</Th>
              <Th fontSize="md" color="white"  minW="120px">Phone</Th>
              <Th fontSize="md" color="white" minW="200px">Email</Th>
              <Th fontSize="md" color="white" minW="130px">Status</Th>
              <Th fontSize="md" color="white" minW="120px">Created By</Th>
              <Th fontSize="md" color="white"minW="120px">Action</Th>
            </Tr>
          </Thead>
          <Tbody>
            {contacts.map((contact) => (
              <Tr key={contact._id} _hover={{ bgColor: '#edf2f7' }}>
                <Td textAlign="center">
                  <Checkbox
                    isChecked={selectedContacts.includes(contact._id)}
                    onChange={() => onSelectContact(contact._id)}
                  />
                </Td>
                <Td>{contact.fname} {contact.lname}</Td>
                <Td>{contact.phoneNumber}</Td>
                <Td>{contact.email}</Td>
                <Td>{contact.isSubscribed ? 'Subscribed' : 'Unsubscribed'}</Td>
                <Td>{contact.contact_create_by?.name}</Td>
                <Td>
                  <Flex gap="2">
                    <Tooltip label="Send Message"  placement="top">
                      <IconButton
                        icon={<FaRegCommentDots  fontSize="lg" color="blue.700" />}
                        size="sm"
                        variant="ghost"
                        aria-label="Send Message"
                        onClick={() => {
                          setSelectedContactForCampaign(contact);
                          onOpen();
                        }}
                      />
                    </Tooltip>

                    <Tooltip label="Update Contact"  placement="top">
                      <IconButton
                        icon={<EditIcon fontSize="lg" color="orange.400" />}
                        size="sm"
                        variant="ghost"
                        aria-label="Update Contact"
                        onClick={() => onOpenUpdateModal(contact)}
                      />
                    </Tooltip>

                    <Tooltip label={contact?.isSubscribed ? 'Unsubscribe' : 'Subscribe'}  placement="top">
                      <IconButton
                        icon={<BellIcon fontSize="lg" color="yellow.500" />}
                        size="sm"
                        variant="ghost"
                        aria-label="Unsubscribe"
                        onClick={() => handleUnsubscribe(contact._id)}
                      />
                    </Tooltip>

                    <Tooltip label="Delete Contact"  placement="top">
                      <IconButton
                        icon={<DeleteIcon fontSize="lg" color="red.500" />}
                        size="sm"
                        variant="ghost"
                        aria-label="Delete"
                        onClick={() => handleDelete(contact._id)}
                      />
                    </Tooltip>
                  </Flex>
                </Td>

              </Tr>
            ))}
          </Tbody>
        </Table>
      </TableContainer>

      <Text mt="2" >
        Showing {currentPage * entries + 1} to {currentPage * entries + contacts?.length} of {total} entries
      </Text>

      <ReactPaginate
      color="#03367f"
        breakLabel="..."
        nextLabel="next >"
        onPageChange={handlePageChange}
        pageRangeDisplayed={5}
        pageCount={Math.ceil(total / entries)}
        previousLabel="< previous"
        containerClassName="pagination"
        activeClassName="active"
      />

      <DeleteConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={confirmDelete}
        title="Delete Contact"
        message="Are you sure you want to delete this contact?"
      />
    </TabPanel>

  );
};

export default ContactList;
