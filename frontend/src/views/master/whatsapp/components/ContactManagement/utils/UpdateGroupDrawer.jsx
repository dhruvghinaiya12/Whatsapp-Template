import {
  Box,
  Button,
  Checkbox,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerOverlay,
  FormLabel,
  Input,
  Stack,
  Text,
} from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { deleteGroupContact, GetGroupById, listGroupContact } from '../../../../../../redux/actions/group.action';

const UpdateGroupDrawer = ({ isOpen, onClose, group, params }) => {
  const [groupName, setGroupName] = useState(group?.name || '');
  const [description, setDescription] = useState(group?.description || '');
  const [checkedContactIds, setCheckedContactIds] = useState(group?.contactIds || []);
  const [contactSearch, setContactSearch] = useState('');
  const dispatch = useDispatch();
  const contacts = useSelector((state) => state.contact?.getAllContacts?.data || []);
  const groupContacts = useSelector((state) => state?.group?.getGroupById?.contactIds);

  useEffect(() => {
    if (group) {
      setGroupName(group.name);
      setDescription(group.description);
      setCheckedContactIds(group.contactIds || []);
      dispatch(GetGroupById(group._id))
      dispatch(listGroupContact(group._id, { search: '' }));
    }
  }, [group, dispatch]);

  const handleCheckboxToggle = (id) => {
    setCheckedContactIds((prev) =>
      prev.includes(id) ? prev.filter((cid) => cid !== id) : [...prev, id]
    );
  };

  const handleUpdateGroupContacts = () => {
    const uncheckedContactIds = group?.contactIds?.filter((id) => !checkedContactIds.includes(id)) || [];
    if (!group?._id || !uncheckedContactIds?.length) return;
    dispatch(deleteGroupContact(group._id, { contactIds: uncheckedContactIds }, params));
    onClose();
  };

const filteredContacts = groupContacts?.filter((contact) =>
  group?.contactIds?.includes(contact._id) &&
  (
    (contact?.fname?.toLowerCase()?.includes(contactSearch.toLowerCase())) ||
    (contact?.phoneNumber?.toLowerCase()?.includes(contactSearch.toLowerCase()))
  )
);
  return (
    <Drawer isOpen={isOpen} placement="right" onClose={onClose}>
      <DrawerOverlay />
      <DrawerContent bg="white">
        <DrawerCloseButton />
        <DrawerHeader borderBottomWidth="1px">Edit Group</DrawerHeader>
        <DrawerBody>
          <Stack spacing="24px">
            <Box>
              <FormLabel>Group Name</FormLabel>
              <Input
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
              />
              <FormLabel mt="3">Description</FormLabel>
              <Input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              <FormLabel mt="3">Group Contact List</FormLabel>
              <Input
                placeholder="Search by name or phone number"
                value={contactSearch}
                onChange={(e) => setContactSearch(e.target.value)}
                mb="3"
              />
              {filteredContacts?.map((contact) => {
                const isChecked = checkedContactIds.includes(contact._id);
                return (
                  <Checkbox
                    key={contact._id}
                    isChecked={isChecked}
                    onChange={() => handleCheckboxToggle(contact._id)}
                  >
                    {contact.fname} {contact.lname} - {contact.phoneNumber}
                  </Checkbox>
                );
              })}
              {filteredContacts?.length === 0 && (
                <Text color="gray.500">No contacts found.</Text>
              )}
            </Box>
          </Stack>
        </DrawerBody>
        <DrawerFooter borderTopWidth="1px">
          <Button variant="outline" mr={3} onClick={onClose}>
            Cancel
          </Button>
          <Button colorScheme="blue" onClick={handleUpdateGroupContacts}>
            Submit
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
};

export default UpdateGroupDrawer;