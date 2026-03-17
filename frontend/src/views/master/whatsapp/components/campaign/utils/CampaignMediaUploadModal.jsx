import React, { useState, useEffect } from 'react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  Input,
  Button,
  Text,
  VStack,
  Box,
  Image,
  Video,
  useToast,
} from '@chakra-ui/react';
import axios from 'axios';
import { BASEURL } from 'baseUrl';

const CampaignMediaUploadModal = ({ isOpen, onClose, headerFormat, onUploadSuccess, onCloseWithoutUpload, selectedTemplate }) => {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [uploaded, setUploaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  useEffect(() => {
    if (isOpen) {
      setFile(null);
      setPreviewUrl(null);
      setUploaded(false);
    }
  }, [isOpen]);

  useEffect(() => {
    // Clean up preview URL when file changes or modal closes
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const getAcceptType = () => {
    switch (headerFormat) {
      case 'IMAGE': return 'image/*';
      case 'VIDEO': return 'video/*';
      case 'DOCUMENT': return '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx';
      default: return '*/*';
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.size > 10 * 1024 * 1024) {
      toast({
        title: 'File too large',
        description: 'Maximum allowed size is 10MB.',
        status: 'error',
        duration: 4000,
        isClosable: true,
      });
      return;
    }
    setFile(selectedFile);
    if (selectedFile && ['IMAGE', 'VIDEO'].includes(headerFormat)) {
      setPreviewUrl(URL.createObjectURL(selectedFile));
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      let response = await axios.post(
        `${BASEURL}/media/upload-sample-media`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      const { media_id } = response.data;
      if (media_id) {
        setUploaded(true);
        onUploadSuccess({ mediaId: media_id, fileName: file.name });
        onClose();
      } else {
        throw new Error('No media_id returned');
      }
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: 'Upload error',
        description: error.message || 'Something went wrong',
        status: 'error',
        duration: 4000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleModalClose = () => {
    if (!uploaded && onCloseWithoutUpload) {
      onCloseWithoutUpload();
    }
    onClose();
  };

  // Extract template components
  const header = selectedTemplate?.components?.find((c) => c.type === 'HEADER');
  const body = selectedTemplate?.components?.find((c) => c.type === 'BODY');
  const footer = selectedTemplate?.components?.find((c) => c.type === 'FOOTER');

  // Replace variables in body text with placeholders (e.g., {{1}} -> [Variable 1])
  const renderBodyText = (text) => {
    if (!text) return '';
    return text.replace(/{{(\d+)}}/g, (_match, num) => `[Variable ${num}]`);
  };

  return (
    <Modal isOpen={isOpen} onClose={handleModalClose} size="lg" isCentered>
      <ModalOverlay />
      <ModalContent bg="white">
        <ModalHeader>Upload {headerFormat}</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <VStack spacing={4} align="stretch">
            {/* Template Preview */}
            <Box
              bg="gray.100"
              p={4}
              borderRadius="md"
              maxW="300px"
              mx="auto"
              border="1px solid"
              borderColor="gray.200"
            >
              {header && headerFormat && ['IMAGE', 'VIDEO', 'DOCUMENT'].includes(headerFormat) && (
                <Box mb={2}>
                  {headerFormat === 'IMAGE' && previewUrl && (
                    <Image
                      src={previewUrl}
                      alt="Media Preview"
                      maxH="200px"
                      objectFit="contain"
                      borderRadius="md"
                    />
                  )}
                  {headerFormat === 'VIDEO' && previewUrl && (
                    <video
                      src={previewUrl}
                      controls
                      style={{ maxHeight: '200px', width: '100%', borderRadius: '8px' }}
                    />
                  )}
                  {headerFormat === 'DOCUMENT' && file && (
                    <Box
                      p={2}
                      bg="gray.200"
                      borderRadius="md"
                      textAlign="center"
                    >
                      <Text fontSize="sm" fontWeight="bold">Document: {file.name}</Text>
                      <Text fontSize="xs" color="gray.600">Document preview not available</Text>
                    </Box>
                  )}
                  {!file && (
                    <Box
                      p={2}
                      bg="gray.200"
                      borderRadius="md"
                      textAlign="center"
                    >
                      <Text fontSize="sm" color="gray.600">No {headerFormat.toLowerCase()} uploaded</Text>
                    </Box>
                  )}
                </Box>
              )}
              {body && (
                <Box mb={2}>
                  <Text fontSize="sm" whiteSpace="pre-wrap">{renderBodyText(body.text)}</Text>
                </Box>
              )}
              {footer && (
                <Box>
                  <Text fontSize="xs" color="gray.500" textAlign="center">{footer.text}</Text>
                </Box>
              )}
            </Box>

            {/* File Input and Upload Button */}
            <Input type="file" accept={getAcceptType()} onChange={handleFileChange} />
            {file && <Text fontSize="sm" color="gray.600">Selected File: {file.name}</Text>}
            <Button
              colorScheme="green"
              width="full"
              onClick={handleUpload}
              isDisabled={!file || loading}
              isLoading={loading}
              loadingText="Uploading..."
            >
              Upload
            </Button>
          </VStack>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};

export default CampaignMediaUploadModal;