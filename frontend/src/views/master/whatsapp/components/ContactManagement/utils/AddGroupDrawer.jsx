import {
  Box,
  Button,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerOverlay,
  FormLabel,
  Input,
  Select,
  Stack,
  Tab,
  TabList,
  Tabs,
} from '@chakra-ui/react';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { addContactToGroup } from '../../../../../../redux/actions/group.action';
import { createGroup } from '../../../../../../redux/actions/group.action';
import { toast } from 'react-toastify';

const AddGroupDrawer = ({
  isOpen,
  onClose,
  selectedContacts,
  params,
  onGroupAdded,
}) => {
  const [groupTabIndex, setGroupTabIndex] = useState(0);
  const [groupName, setGroupName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedGroupId, setSelectedGroupId] = useState(null);
  const dispatch = useDispatch();
  const groups = useSelector((state) => state.group?.getAllGroup?.data || []); 

  const handleAddGroup = () => {
    dispatch(
      createGroup(
        { name: groupName, contactIds: selectedContacts, description },
        params,
      ),
    );
    setGroupName('');
    setDescription('');
    onClose();
    if (selectedContacts.length > 0) onGroupAdded();
  };

const handleAddContactToGroup = () => {
  if (!selectedGroupId || selectedContacts.length === 0) {
    toast.error("Please select a group and at least one contact.");
    return;
  }

  dispatch(
    addContactToGroup(
      selectedGroupId,
      { contactIds: selectedContacts },
      params,
    )
  )
    .then(() => {
      onClose();
      onGroupAdded();
    })
    .catch(() => {
    });
};


  return (
    <Drawer isOpen={isOpen} placement="right" onClose={onClose}>
      <DrawerOverlay />
      <DrawerContent bg="white">
        <DrawerCloseButton />
        <DrawerHeader borderBottomWidth="1px">
          Create a new account
        </DrawerHeader>
        <DrawerBody>
          <Stack spacing="24px">
            <Tabs index={groupTabIndex} onChange={setGroupTabIndex}>
              <TabList justifyContent="space-between">
                <Tab
                  _selected={{
                    color: '#03367F',
                    borderBottom: '2px solid #03367F',
                  }}
                >
                  New Group
                </Tab>
                <Tab
                  _selected={{
                    color: '#03367F',
                    borderBottom: '2px solid #03367F',
                  }}
                >
                  Add To Existing
                </Tab>
              </TabList>
            </Tabs>
            {groupTabIndex === 0 ? (
              <Box>
                <FormLabel>Group Name</FormLabel>
                <Input
                  placeholder="Enter Group Name"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                />
                <FormLabel mt="3">Description</FormLabel>
                <Input
                  placeholder="Enter Group Description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </Box>
            ) : (
              <Box>
                <FormLabel>Select Group</FormLabel>
                <Select
                  placeholder="Select Group"
                  onChange={(e) => setSelectedGroupId(e.target.value)}
                >
                  {groups.map((group) => (
                    <option key={group._id} value={group._id}>
                      {group.name}
                    </option>
                  ))}
                </Select>
              </Box>
            )}
          </Stack>
        </DrawerBody>
        <DrawerFooter borderTopWidth="1px">
          <Button variant="outline" mr={3} onClick={onClose}>
            Cancel
          </Button>
          {groupTabIndex === 0 ? (
            <Button colorScheme="blue" onClick={handleAddGroup}>
              Submit
            </Button>
          ) : (
            <Button colorScheme="blue" onClick={handleAddContactToGroup}>
              Submit
            </Button>
          )}
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
};

export default AddGroupDrawer;
