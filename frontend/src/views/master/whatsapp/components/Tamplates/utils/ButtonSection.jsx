import React from 'react';
import {
  Box,
  Button,
  Flex,
  Input,
  Select,
  Text,
} from '@chakra-ui/react';
import { GoPlus } from 'react-icons/go';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';

const ButtonSection = ({
  buttonType,
  setButtonType,
  buttonOptions = [],
  ctaButtons = [],
  handleCTATypeChange,
  handleCTAInputChange,
  quickReplies = [],
  handleQuickReplyChange,
  handleAddQuickReply,
  handleAddCTAButton,
}) => {
  return (
    <Box mt="3">
      <Text fontSize="xl">Button (Optional)</Text>
      <Select value={buttonType} onChange={(e) => setButtonType(e.target.value)} bg="white" rounded="2xl">
        {(buttonOptions || []).map((option, idx) => (
          <option key={idx} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>

      {buttonType === 'calltoaction' && (
        <Box mt="3" className="flex gap-4 justify-between flex-col">
          {(ctaButtons || []).map((btn, index) => (
            <Flex key={index} gap="4" justify="space-between" mb="4" wrap="wrap">
              <Box>
                <Text fontSize="xl">Type Of Action</Text>
                <Select
                  value={btn.type}
                  width="300px"
                  onChange={(e) => handleCTATypeChange(index, e.target.value)}
                  bg="white"
                  rounded="2xl"
                >
                  <option value="callNumber">Call Phone Number</option>
                  <option value="visitwebsite">Visit Website</option>
                </Select>
              </Box>
              <Box>
                <Text fontSize="xl">Button Text</Text>
                <Input
                  type="text"
                  width="100px"
                  value={btn.text}
                  onChange={(e) => handleCTAInputChange(index, 'text', e.target.value)}
                  bg="white" rounded="2xl"
                />
              </Box>

              {btn.type === 'callNumber' ? (
                <>
                  <Box rounded="2xl">
                    <Text fontSize="xl" mb={2}>
                      Country
                    </Text>
                    <PhoneInput
                      country="in"
                      value={btn.country}
                      onChange={(value, data) => {
                        // value = 919876543210
                        // data.dialCode = '91'
                        // Save both country code and phone
                        handleCTAInputChange(index, 'country', data.dialCode);
                        handleCTAInputChange(index, 'phone', value.slice(data.dialCode.length));
                      }}
                      inputStyle={{ width: '90px' }}
                      containerStyle={{ marginBottom: '1rem' }}
                      enableSearch
                    />
                  </Box>
                  <Box>
                    <Text fontSize="xl">Phone Number</Text>
                    <Input
                      type="tel"
                      width="300px"
                      placeholder="Enter Phone Number"
                      value={btn.phone}
                      onChange={(e) => handleCTAInputChange(index, 'phone', e.target.value)}
                      bg="white" rounded="2xl"
                    />
                  </Box>
                </>
              ) : (
                <>
                  <Box>
                    <Text fontSize="xl">URL Type</Text>
                    <Select
                      value={btn.urlType}
                      onChange={(e) => handleCTAInputChange(index, 'urlType', e.target.value)}
                      bg="white" rounded="2xl"
                    >
                      <option value="static">Static</option>
                      <option value="dynamic">Dynamic</option>
                    </Select>
                  </Box>
                  <Box>
                    <Text fontSize="xl">Website URL</Text>
                    <Input
                      type="url"
                      width="300px"
                      placeholder="Ex. http://"
                      value={btn.websiteUrl}
                      onChange={(e) => handleCTAInputChange(index, 'websiteUrl', e.target.value)}
                      bg="white" rounded="2xl"
                    />
                  </Box>
                </>
              )}
            </Flex>
          ))}
          {ctaButtons.length === 1 && (
            <Button mt="2" colorScheme="blue" variant="outline" onClick={handleAddCTAButton}>
              Add Another Button
            </Button>
          )}
        </Box>
      )}

      {buttonType === 'quickreply' && (
        <Box mt="3">
          {(quickReplies || []).map((reply, idx) => (
            <Flex key={idx} gap="2" align="center" mb="2">
              <Input
                value={reply}
                onChange={(e) => handleQuickReplyChange(e.target.value, idx)}
                placeholder={`Quick Reply ${idx + 1}`}
                width="250px"
                borderRadius="2xl"
                bg="white" rounded="2xl"
              />
              <Button
                bg="#FF9403"
                _hover={{ bg: '#FF9403' }}
                color="white"
                onClick={handleAddQuickReply}
                rounded="md"
                px="2"
                minW="40px"
                height="40px"
              >
                <GoPlus size="25" />
              </Button>
            </Flex>
          ))}
        </Box>
      )}
    </Box>
  );
};

export default ButtonSection;
