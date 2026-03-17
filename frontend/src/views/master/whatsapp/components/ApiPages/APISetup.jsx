import React, { useState, useEffect } from 'react';
import {
  Box, Text, Input, Button, Flex, Switch,
  FormControl, FormLabel
} from '@chakra-ui/react';
import { useDispatch, useSelector } from 'react-redux';
import {
  createApiSetup,
  getApiSetup,
  updateApiSetup
} from '../../../../../redux/actions/apiSetup.action';

import { useDisclosure } from "@chakra-ui/react";
import LongLivedTokenModal from './LongLivedTokenModal';

const APISetup = () => {
  const dispatch = useDispatch();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [loader, setLoader] = useState(false);
  const apiSetupState = useSelector((state) => state.apiSetup || {});
  const apiSetup = apiSetupState?.getApiSetup?.data;

  const [formData, setFormData] = useState({
    username: '5cf9a514c98349f8ae9ce3c3486bdad',
    password: 'b5775e6c598492798cef67f8616ad3',
    apiProvider: 'Cloud API',
    facebookAppId: '',
    registerdNumber: '',
    phoneNumberId: '',
    wabaId: '',
    permanentToken: '',
    forwardMessages: false,
  });

  useEffect(() => {
    dispatch(getApiSetup());
  }, [dispatch]);

  useEffect(() => {
    if (apiSetup && Object.keys(apiSetup).length > 0) {
      setFormData((prev) => ({
        ...prev,
        ...apiSetup,
        username: apiSetup.username || prev.username,
        password: apiSetup.password || prev.password,
        apiProvider: apiSetup.apiProvider || prev.apiProvider,
      }));
    }
  }, [apiSetup]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(createApiSetup(formData));
  };

  const handleUpdate = (e) => {
    setLoader(true)
    e.preventDefault();
    dispatch(updateApiSetup(formData?._id, formData)).then(()=>{
      setLoader(false)
    })
    
  };

  const isExisting = !!formData?._id;

  return (
    <Box p="6" mt='12' bg="#f9f9f9" minHeight="100vh">

        {loader && (
                <div className="loaderAdd">
                    <div className="loader_line">
                        <img src={localStorage.getItem('logo')} className="w-[130px]" alt="Loading" />
                    </div>
                </div>
            )}
      
      <Text fontSize="md" color="#666" fontWeight="semibold"  mb="6">
        These keys will allow you to authenticate API requests.
      </Text>
      {/* <FormControl mb="4">
        <FormLabel>Username</FormLabel>
        <Input
          name="username"
          value={formData.username}
          onChange={handleChange}
          isReadOnly
        />
      </FormControl>
      <FormControl mb="4">
        <FormLabel>Password</FormLabel>
        <Input
          name="password"
          value={formData.password}
          onChange={handleChange}
          isReadOnly
        />
      </FormControl> */}
      <FormControl m="4">
        <FormLabel>Facebook APP ID:</FormLabel>
        <Input
          name="facebookAppId"
          value={formData.facebookAppId}
          onChange={handleChange}
          placeholder="We need your Facebook AppId for WhatsApp Template creation."
        />
      </FormControl>
      <Text fontSize="lg" fontWeight="bold" mb="4">
        Enter your Official WhatsApp API Credentials
      </Text>
      <Flex mb="4" gap="4">
        <Button
          bg="#2ecc71"
          color="white"
          _hover={{ bg: '#27ae60' }}
          flex="1"
          onClick={onOpen}
        >
          Generate Long Term Access Token
        </Button>
        <LongLivedTokenModal isOpen={isOpen} onClose={onClose} />
        <Button bg="#2ecc71" color="white" _hover={{ bg: '#27ae60' }} flex="1">
          Synchronize Templates
        </Button>
      </Flex>
      <FormControl mb="4">
        <FormLabel>Api Provider *</FormLabel>
        <Input
          name="apiProvider"
          value={formData.apiProvider}
          onChange={handleChange}
          isReadOnly
        />
      </FormControl>
      <FormControl mb="4">
        <FormLabel>Phone Number Id</FormLabel>
        <Input
          name="phoneNumberId"
          value={formData.phoneNumberId}
          onChange={handleChange}
        />
      </FormControl>
      <FormControl mb="4">
        <FormLabel>Registered Number (with country code) *</FormLabel>
        <Input
          name="registerdNumber"
          placeholder="917576888326"
          onChange={handleChange}
          value={formData.registerdNumber}
        />
      </FormControl>
      <FormControl mb="4">
        <FormLabel>WhatsApp Business Account Id</FormLabel>
        <Input
          name="wabaId"
          value={formData.wabaId}
          onChange={handleChange}
        />
      </FormControl>
      <FormControl mb="4">
        <FormLabel>Permanent Access Token</FormLabel>
        <Input
          name="permanentToken"
          value={formData.permanentToken}
          onChange={handleChange}
          placeholder="Enter your permanent access token"
        />
      </FormControl>
      <Button
        bg="#2ecc71"
        color="white"
        _hover={{ bg: '#27ae60' }}
        mb="6"
        onClick={isExisting ? handleUpdate : handleSubmit}
      >
        {isExisting ? "Update" : "Submit"}
      </Button>
      {/* <Flex align="center" gap="2">
        <Text fontSize="sm">Do you want to forward messages to your WhatsApp number?</Text>
        <Switch
          name="forwardMessages"
          isChecked={formData.forwardMessages}
          onChange={handleChange}
          colorScheme="green"
        />
      </Flex> */}
    </Box>
  );
};

export default APISetup;


