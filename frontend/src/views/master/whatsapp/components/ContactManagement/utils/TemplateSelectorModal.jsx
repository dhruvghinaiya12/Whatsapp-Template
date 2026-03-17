import {
  Box,
  Button,
  Flex,
  Input,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Select,
  Text,
  Spinner,
  Img,
} from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getTemplates } from '../../../../../../redux/actions/template.action';
import { toast } from 'react-toastify';
import { BASEURL } from 'baseUrl';
import TemplatePicture from '../../../../../../assets/img/template image/BrowseMedia.png';

const TemplateSelectorModal = ({ isOpen, onClose, contact }) => {
  const dispatch = useDispatch();
  const templates = useSelector(
    (state) => state.template?.getTemplates?.data?.data || [],
  );

  const approvedTemplates = templates.filter((t) => t.status === 'APPROVED');
  // console.log(approvedTemplates);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [mediaFile, setMediaFile] = useState(null);
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaUploading, setMediaUploading] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [variableMapping, setVariableMapping] = useState({});
  const [mediaPreviewUrl, setMediaPreviewUrl] = useState('');
  const [sending, setSending] = useState(false)

  useEffect(() => {
    if (isOpen) {
      dispatch(getTemplates());
    }
  }, [dispatch, isOpen]);

  const resetModalState = () => {
    setSelectedTemplate(null);
    setMediaFile(null);
    setMediaUrl('');
    setMediaUploading(false);
    setUploadedFileName('');
    setVariableMapping({});
    setMediaPreviewUrl('');
  };

  const handleClose = () => {
    resetModalState();
    onClose();
  };

  const extractVariables = (template) => {
    const bodyText =
      template?.components.find((c) => c.type === 'BODY')?.text || '';
    const matches = [...bodyText.matchAll(/{{(\d+)}}/g)];
    const vars = {};
    matches.forEach(([, index]) => {
      vars[index] = { field: '', default: '' };
    });
    setVariableMapping(vars);
  };

  const getFieldValue = (contact, index) => {
    const mapping = variableMapping[index];
    if (!mapping) return '';
    switch (mapping.field) {
      case 'firstName':
        return contact.fname || mapping.default || '';
      case 'lastName':
        return contact.lname || mapping.default || '';
      case 'fullName':
        return (
          `${contact.fname || ''} ${contact.lname || ''}`.trim() ||
          mapping.default ||
          ''
        );
      default:
        return contact?.[mapping.field] || mapping.default || '';
    }
  };

  const handleMediaUpload = async () => {
    if (!mediaFile || mediaUploading) return null;

    if (mediaUrl) return mediaUrl;

    const formData = new FormData();
    formData.append('file', mediaFile);
    setMediaUploading(true);

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${BASEURL}/media/upload-sample-media`, {
        method: 'POST',
        body: formData,
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });

      const data = await res.json();

      if (data.media_id) {
        setMediaUrl(data.media_id);
        toast.success('Media uploaded successfully!');
        return data.media_id;
      } else {
        toast.error('Upload failed: media_id not returned');
        return null;
      }
    } catch (err) {
      console.error('Upload error:', err);
      toast.error('Upload failed: Network or server error');
      return null;
    } finally {
      setMediaUploading(false);
    }
  };

  const handleSendSingleMessage = async () => {
    if (!selectedTemplate || !contact) return;

    setSending(true);

    const header = selectedTemplate.components.find((c) => c.type === 'HEADER');
    const body = selectedTemplate.components.find((c) => c.type === 'BODY');
    const hasVariables = /{{\d+}}/.test(body?.text || '');
    const format = header?.format?.toUpperCase();

    let mediaIdToUse = null;

    if (['IMAGE', 'VIDEO', 'DOCUMENT'].includes(format) && mediaFile) {
      const uploadedId = await handleMediaUpload();
      if (!uploadedId) {
        toast.error('Message send aborted due to failed media upload.');
        setSending(false);
        return;
      }
      mediaIdToUse = uploadedId;
    }

    const bodyParams = Object.keys(variableMapping)
      .sort((a, b) => +a - +b)
      .map((index) => getFieldValue(contact, index));

    const parameters = {
      body: hasVariables ? bodyParams : [],
    };

    if (mediaIdToUse) {
      parameters.header = {
        type: format.toLowerCase(),
        value: mediaIdToUse,
      };
      if (uploadedFileName) {
        parameters.header.filename = uploadedFileName;
      }
    }

    const payload = {
      to: contact.phoneNumber,
      templateId: selectedTemplate.id || selectedTemplate.templateId,
      templateName: selectedTemplate.name,
      fromNumberId: '917575888326',
      languageCode: selectedTemplate.language || selectedTemplate.languageCode,
      parameters,
    };

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${BASEURL}/campaigns/send-single-message`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        toast.success('Message sent successfully!');
        handleClose();
      } else {
        const errorText = await res.text();
        toast.error(`Failed to send message. Server says: ${errorText}`);
        console.error('❌ Server error:', errorText);
      }
    } catch (err) {
      console.error(err);
      toast.error('Network error while sending message');
    } finally {
      setSending(false);
    }
  };


  return (
    <Modal isOpen={isOpen} isCentered onClose={handleClose} size="6xl">
      <ModalOverlay />
      <ModalContent bg="white" maxW="4xl" minH="600px">
        <ModalHeader>Send Message Using Template</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <Flex gap="6" align="flex-start">
            <Box justifyContent="center" alignItems="center" w="50%">
              <Select
                placeholder="Choose a template"
                onChange={(e) => {
                  const selectedId = e.target.value;
                  const template = approvedTemplates.find(
                    (t) => t.id === selectedId,
                  );
                  if (template) {
                    setSelectedTemplate(template);
                    extractVariables(template);
                  }
                }}
              >
                <option value="" disabled hidden>
                  Choose a template
                </option>
                {approvedTemplates.map((template) => (
                  <option key={template.id} value={template.id}>
                    {template.name}
                  </option>
                ))}
              </Select>
            </Box>

            {selectedTemplate && (
              <Box
                flex="2"
                border="1px solid #ddd"
                borderRadius="lg"
                p="4"
                boxShadow="sm"
                bg="white"
                fontSize="sm"
              >
                {/* Name and Language */}
                <Text fontWeight="bold" mb="2">
                  Name: {selectedTemplate.name} ({selectedTemplate.language})
                </Text>

                {/* Header */}
                {(() => {
                  const headerComponent = selectedTemplate.components.find(
                    (c) => c.type === 'HEADER',
                  );
                  const headerFormat = headerComponent?.format?.toUpperCase();

                  return (
                    <>
                      <Text fontWeight="bold" mt="3" mb="1">
                        Header
                      </Text>
                      {headerFormat === 'TEXT' && (
                        <Text>{headerComponent?.text}</Text>
                      )}

                      {['IMAGE', 'VIDEO', 'DOCUMENT'].includes(
                        headerFormat,
                      ) && (
                          <>
                            {!mediaFile && (
                              <Box
                                as="button"
                                onClick={() => {
                                  const input = document.createElement('input');
                                  input.type = 'file';
                                  input.accept =
                                    'image/*,video/*,.pdf,.doc,.docx';
                                  input.onchange = (e) => {
                                    const file = e.target.files[0];
                                    if (file) {
                                      setMediaFile(file);
                                      setUploadedFileName(file.name);
                                      setMediaUrl('');
                                      if (file.type.startsWith('image/')) {
                                        setMediaPreviewUrl(
                                          URL.createObjectURL(file),
                                        );
                                      } else {
                                        setMediaPreviewUrl('');
                                      }
                                    }
                                  };
                                  input.click();
                                }}
                                cursor="pointer"
                                mt="2"
                                _hover={{ opacity: 0.9 }}
                                maxW="150px"
                              >
                                <Img src={TemplatePicture} alt="Select Media" />
                              </Box>
                            )}

                            {mediaPreviewUrl && (
                              <Box mt="4">
                                <Text fontWeight="medium" mb="2">
                                  Image Preview:
                                </Text>
                                <img
                                  src={mediaPreviewUrl}
                                  alt="Selected"
                                  style={{
                                    maxWidth: '200px',
                                    borderRadius: '8px',
                                  }}
                                />
                              </Box>
                            )}

                            {mediaFile && !mediaUrl && (
                              <Button
                                onClick={handleMediaUpload}
                                mt="2"
                                colorScheme="green"
                                size="sm"
                                isLoading={mediaUploading}
                                isDisabled={mediaUploading}
                                rightIcon={
                                  mediaUploading ? <Spinner size="sm" /> : null
                                }
                              >
                                Upload Media
                              </Button>
                            )}

                            {mediaUrl && !mediaUploading && (
                              <Text fontSize="sm" mt="2" color="green.600">
                                ✅ Media uploaded successfully
                              </Text>
                            )}
                          </>
                        )}
                    </>
                  );
                })()}

                {/* Body */}
                <Text fontWeight="bold" mt="5">
                  Body
                </Text>
                <Text whiteSpace="pre-wrap" mt="2" color="#333">
                  {
                    selectedTemplate.components.find((c) => c.type === 'BODY')
                      ?.text
                  }
                </Text>

                {/* Variables */}
                {Object.keys(variableMapping).length > 0 && (
                  <>
                    <Text fontWeight="bold" mt="4">
                      Variables
                    </Text>
                    {Object.entries(variableMapping).map(([index, value]) => (
                      <Flex key={index} gap="2" align="center" mt="2">
                        <Text>{`{{${index}}}`}:</Text>
                        <Select
                          value={value.field}
                          onChange={(e) =>
                            setVariableMapping((prev) => ({
                              ...prev,
                              [index]: {
                                ...prev[index],
                                field: e.target.value,
                              },
                            }))
                          }
                        >
                          <option value="" disabled>
                            Select Field
                          </option>
                          <option value="firstName">First Name</option>
                          <option value="lastName">Last Name</option>
                          <option value="fullName">Full Name</option>
                        </Select>
                        <Input
                          placeholder="Default"
                          value={value.default}
                          onChange={(e) =>
                            setVariableMapping((prev) => ({
                              ...prev,
                              [index]: {
                                ...prev[index],
                                default: e.target.value,
                              },
                            }))
                          }
                        />
                      </Flex>
                    ))}
                  </>
                )}

                {/* Footer */}
                {selectedTemplate.components.find(
                  (c) => c.type === 'FOOTER',
                ) && (
                    <Box mt="6" fontStyle="italic" color="gray.600">
                      {
                        selectedTemplate.components.find(
                          (c) => c.type === 'FOOTER',
                        )?.text
                      }
                    </Box>
                  )}

                {/* Buttons */}
                {selectedTemplate.components.find((c) => c.type === 'BUTTONS')
                  ?.buttons?.length > 0 && (
                    <Flex gap="4" mt="6">
                      {selectedTemplate.components
                        .find((c) => c.type === 'BUTTONS')
                        ?.buttons.map((btn, i) => (
                          <Button
                            key={i}
                            size="sm"
                            colorScheme="blue"
                            variant="outline"
                          >
                            {btn.text}
                          </Button>
                        ))}
                    </Flex>
                  )}
              </Box>
            )}
          </Flex>
        </ModalBody>
        <ModalFooter>
          <Button
            colorScheme="blue"
            onClick={handleSendSingleMessage}
            isLoading={sending}
            loadingText="Sending..."
            isDisabled={(() => {
              if (!selectedTemplate) return true;

              const header = selectedTemplate.components.find(
                (c) => c.type === 'HEADER',
              );
              const headerFormat = header?.format?.toUpperCase();

              const requiresMedia = ['IMAGE', 'VIDEO', 'DOCUMENT'].includes(headerFormat);
              const mediaMissing = requiresMedia && !mediaUrl;

              const hasVariables = Object.keys(variableMapping).length > 0;
              const anyVariableIncomplete =
                hasVariables &&
                Object.values(variableMapping).some((v) => !v.field && !v.default);

              return mediaMissing || anyVariableIncomplete || sending;
            })()}
          >
            Send
          </Button>
          <Button variant="ghost" onClick={handleClose}>
            Cancel
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default TemplateSelectorModal;
