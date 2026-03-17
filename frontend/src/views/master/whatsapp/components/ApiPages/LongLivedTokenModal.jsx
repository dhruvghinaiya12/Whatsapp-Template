import React, { useState } from "react";
import {
  Modal, ModalOverlay, ModalContent, ModalHeader, ModalCloseButton,
  ModalBody, ModalFooter, Button, FormControl, FormLabel, Input, useToast
} from "@chakra-ui/react";
import { useDispatch } from "react-redux";
import { postLongLivedToken } from "../../../../../redux/actions/apiSetup.action";

const LongLivedTokenModal = ({ isOpen, onClose }) => {
  const dispatch = useDispatch();
  const toast = useToast();

  const [formData, setFormData] = useState({
    facebookAppId: "",
    facebookAppSecret: "",
    shortLivedToken: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    try {
      const response = await dispatch(postLongLivedToken(formData));

      // Copy result token to clipboard if returned
      if (response?.payload?.access_token) {
        await navigator.clipboard.writeText(response.payload.access_token);
        toast({
          title: "Token copied to clipboard.",
          status: "success",
          duration: 3000,
          isClosable: true,
        });
      }

      onClose();
    } catch (error) {
      toast({
        title: "Failed to generate token",
        description: error?.message || "Something went wrong",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered size="md">
      <ModalOverlay />
      <ModalContent bg="white">
        <ModalHeader>Generate Long Term Access Token</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <FormControl mb="4" isRequired>
            <FormLabel>App ID</FormLabel>
            <Input
              name="facebookAppId"
              value={formData.facebookAppId}
              onChange={handleChange}
              placeholder="Enter Facebook App ID"
            />
          </FormControl>
          <FormControl mb="4" isRequired>
            <FormLabel>App Secret</FormLabel>
            <Input
              name="facebookAppSecret"
              value={formData.facebookAppSecret}
              onChange={handleChange}
              placeholder="Enter App Secret"
            />
          </FormControl>
          <FormControl mb="2" isRequired>
            <FormLabel>Access Token</FormLabel>
            <Input
              name="shortLivedToken"
              value={formData.shortLivedToken}
              onChange={handleChange}
              placeholder="Enter Short Lived Token"
            />
          </FormControl>
        </ModalBody>
        <ModalFooter>
          <Button
            bg="#2ecc71"
            color="white"
            _hover={{ bg: "#27ae60" }}
            onClick={handleSave}
          >
            Save
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default LongLivedTokenModal;
