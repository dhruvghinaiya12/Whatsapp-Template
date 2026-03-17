import React, { useState, useEffect } from 'react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
  Button,
  Text,
  Input,
  Box,
  VStack,
  Flex,
  useColorModeValue,
} from '@chakra-ui/react';

import WhatsAppMessagePreview from './WhatsAppMessagePreview';

const AddSampleModal = ({
  isOpen,
  onClose,
  mediaType,
  messageText = '',
  headerType,
  media,
  headerText,
  footerText,
  buttonType,
  quickReplies,
  ctaButtons,
  onDone,
  bodyVariableExamples,
  setBodyVariableExamples,
}) => {
  const [file, setFile] = useState(null);

  // console.log("footer",footerText);
  // console.log("messageText",messageText);

  useEffect(() => {
    if (media && !file) {
      setFile({ name: media.split('/').pop() });
    } else if (!isOpen) {
      setFile(null);
    }
  }, [media, file, isOpen]);
  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const extractVariables = (text) => {
    const matches = text.match(/{{\d+}}/g);
    const uniqueVars = [...new Set(matches || [])];
    return uniqueVars;
  };

  const variables = extractVariables(messageText);
  const bgColor = useColorModeValue('white', 'gray.800');
  
  const replaceVariables = (text, variableValues) => {
  return text.replace(/{{\d+}}/g, (match) => {
    return variableValues?.[match] || match;
  });
};


  return (
    <Modal isOpen={isOpen} onClose={onClose} size="6xl">
      <ModalOverlay />
      <ModalContent
        bg={bgColor}
        rounded="2xl"
        boxShadow="lg"
        maxW="70%"
        maxH="90vh"
      >
        <ModalHeader fontWeight="bold">Add Sample</ModalHeader>
        <ModalCloseButton />

        <ModalBody px={6} py={2}>
          <Flex gap={6} height="calc(90vh - 160px)">
            {/* LEFT PANEL */}
            <Box w="50%">
              <VStack spacing={6} align="stretch">
                {mediaType && (
                  <Box>
                    <Text fontWeight="semibold" mb={2}>
                      Upload{' '}
                      {mediaType.charAt(0).toUpperCase() + mediaType.slice(1)}
                    </Text>

                    {/* If media already uploaded or selected */}
                    {media || file ? (
                      <Box
                        border="1px solid #CBD5E0"
                        p={3}
                        rounded="md"
                        bg="gray.100"
                        display="flex"
                        justifyContent="space-between"
                        alignItems="center"
                        gap="2"
                      >
                        <Text fontSize="sm" noOfLines={1} flex="1">
                          {(file && file.name) ||
                            (typeof media === 'string'
                              ? media.split('/').pop()
                              : 'Uploaded media')}
                        </Text>
                        <Button
                          size="sm"
                          colorScheme="red"
                          onClick={() => {
                            setFile(null);
                            onDone(mediaType, null); // reset in parent
                          }}
                        >
                          Remove
                        </Button>
                      </Box>
                    ) : (
                      // Upload input
                      <Box
                        border="2px dashed #CBD5E0"
                        p={4}
                        rounded="md"
                        bg="gray.50"
                        _hover={{ bg: 'gray.100' }}
                        transition="background 0.2s ease"
                      >
                        <Input
                          type="file"
                          variant="unstyled"
                          accept={
                            mediaType === 'image'
                              ? 'image/*'
                              : mediaType === 'video'
                              ? 'video/*'
                              : '.pdf,.doc,.docx'
                          }
                          onChange={handleFileChange}
                        />
                      </Box>
                    )}
                  </Box>
                )}

                {variables.length > 0 && (
                  <Box>
                    <Text fontWeight="semibold" mb={2}>
                      Variable Examples
                    </Text>
                    <VStack spacing={4} align="stretch">
                      {variables.map((variable) => (
                        <Box key={variable}>
                          <Input
                            value={bodyVariableExamples?.[variable] || ''}
                            placeholder={`Enter example for ${variable}`}
                            onChange={(e) =>
                              setBodyVariableExamples((prev) => ({
                                ...prev,
                                [variable]: e.target.value,
                              }))
                            }
                            bg="white"
                            rounded="md"
                          />
                        </Box>
                      ))}
                    </VStack>
                  </Box>
                )}
              </VStack>
            </Box>

            {/* RIGHT PANEL */}
            <Box w="50%" pl={2} overflow={'auto'}>
              <Box
                bg="gray.100"
                p={4}
                rounded="lg"
                height="100%"
                overflow="hidden"
              >
                <WhatsAppMessagePreview
                  headerType={headerType}
                  media={file || media}
                  headerText={headerText}
                  messageText={replaceVariables(
                    messageText,
                    bodyVariableExamples,
                  )}
                  footerText={footerText}
                  buttonType={buttonType}
                  quickReplies={quickReplies}
                  ctaButtons={ctaButtons}
                />
              </Box>
            </Box>
          </Flex>
        </ModalBody>

        <ModalFooter>
          <Button onClick={onClose} colorScheme="gray" rounded="xl" mr={3}>
            Cancel
          </Button>
          <Button
            colorScheme="green"
            rounded="xl"
            onClick={() => {
              onDone(mediaType, file instanceof File ? file : null);
              onClose();
            }}
          >
            Done
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default AddSampleModal;
