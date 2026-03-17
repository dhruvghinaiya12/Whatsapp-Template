import {
  Button,
  Flex,
  Input,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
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
} from '@chakra-ui/react';
import { useEffect } from 'react';
import { useState } from 'react';
import { BsThreeDotsVertical } from 'react-icons/bs';
import * as XLSX from 'xlsx';
import { toast } from 'react-toastify';
import ReactPaginate from 'react-paginate';
import { useDispatch, useSelector } from 'react-redux';
import {
  getAllGroup,
  getAllGroupDropdown,
  GetGroupById,
} from '../../../../../redux/actions/group.action';
import { deleteGroup } from '../../../../../redux/actions/group.action';
import DeleteConfirmModal from '../commonDeleteModal/DeleteConfirmModal';

const GroupList = ({ onOpenUpdateDrawer, setGroupParams }) => {
  const [search, setSearch] = useState('');
  const [entries, setEntries] = useState(10);
  const [currentPage, setCurrentPage] = useState(0);
  const dispatch = useDispatch();
  const groupState = useSelector((state) => state.group || {});
  const groups = groupState?.getAllGroup?.data || [];
  const groupDropdown = groupState?.getAllGroupDropdown?.data || [];
  const total = groupState?.getAllGroup?.totalCount || 0;
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [groupToDelete, setGroupToDelete] = useState(null);

  useEffect(() => {
    dispatch(getAllGroup({ page: currentPage + 1, limit: entries, search }));
    dispatch(getAllGroupDropdown());
  }, [search, entries, currentPage, dispatch]);

  useEffect(() => {
    setGroupParams({ page: currentPage + 1, limit: entries, search });
  }, [currentPage, entries, search, setGroupParams]);

  const handlePageChange = ({ selected }) => setCurrentPage(selected);
  const handleDelete = (id) => {
    setGroupToDelete(id);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (groupToDelete) {
      dispatch(
        deleteGroup(groupToDelete, {
          page: currentPage + 1,
          limit: entries,
          search,
        }),
      );
      setShowDeleteModal(false);
      setGroupToDelete(null);
    }
  };
  const formateDate = (date) =>
    new Date(date).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  const exportGroup = async (id) => {
    try {
      // Dispatch and wait for the group data
      const response = await dispatch(GetGroupById(id));
      // Safely extract contact data from the response payload
      const data = response?.data?.data?.contactIds || [];

      if (!data.length) {
        toast.warn('No contacts to export.');
        return;
      }

      const formattedData = data.map((contact) => ({
        Name: `${contact?.fname || ''} ${contact?.lname || ''}`.trim(),
        Phone: contact?.phoneNumber || '',
        Email: contact?.email || '',
        Subscribed: contact?.isSubscribed ? 'Yes' : 'No',
      }));

      const worksheet = XLSX.utils.json_to_sheet(formattedData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Contacts');

      const filename = `Contacts_${formattedData.length}.xlsx`;
      XLSX.writeFile(workbook, filename);

      toast.success('Contacts exported successfully.');
    } catch (error) {
      console.error(error);
      toast.error('Failed to export contacts.');
    }
  };

  return (
    <TabPanel p="0">
      <Flex mb="4" justify="space-between">
        <Text>
          <Text as="span" fontWeight="bold" mx="1">
            {groups.length}
          </Text>{' '}
          Groups.
        </Text>
        <Flex gap="3">
          <Input
            w="200px"
            placeholder="Search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select
            w="100px"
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
          <Thead bg="#03367f">
            <Tr>
              <Th fontSize="md" py="2" color="white" minW="150px">
                Name
              </Th>
              <Th fontSize="md" color="white" minW="120px">
                Members
              </Th>
              <Th fontSize="md" color="white" minW="200px">
                Description
              </Th>
              <Th fontSize="md" color="white" minW="120px">
                Created By
              </Th>
              <Th fontSize="md" color="white" minW="130px">
                Created Date
              </Th>
              <Th fontSize="md" color="white" minW="80px">
                Action
              </Th>
            </Tr>
          </Thead>
          <Tbody>
            {groups.map((group) => (
              <Tr key={group._id} _hover={{ bgColor: '#edf2f7' }} height="50px">
                <Td>{group.name}</Td>
                <Td>{group.contactIds?.length}</Td>
                <Td>{group.description}</Td>
                <Td>{group.group_created_by?.name}</Td>
                <Td>{formateDate(group.createdAt)}</Td>
                <Td>
                  <Menu>
                    <MenuButton as={Button} variant="ghost" size="sm">
                      <BsThreeDotsVertical />
                    </MenuButton>
                    <MenuList>
                      <MenuItem onClick={() => onOpenUpdateDrawer(group)}>
                        Update Group
                      </MenuItem>
                      <MenuItem
                        onClick={() => handleDelete(group._id)}
                        textColor="#e7515a"
                      >
                        Delete Group
                      </MenuItem>
                      <MenuItem onClick={() => exportGroup(group._id)}>
                        Export Group
                      </MenuItem>
                    </MenuList>
                  </Menu>
                </Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      </TableContainer>
      <Text mt="2">
        Showing {currentPage * entries + 1} to{' '}
        {currentPage * entries + groups.length} of {total} entries
      </Text>
      <ReactPaginate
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
        title="Delete Group"
        message="Are you sure you want to delete this group?"
      />
    </TabPanel>
  );
};

export default GroupList;
