import React from 'react';
import {
  Box,
  Flex,
  Text,
  Icon,
  Avatar,
  Image
} from '@chakra-ui/react';
import { FcPrevious } from 'react-icons/fc';
import { MdVerified } from 'react-icons/md';
import { IoCallOutline, IoVideocamOutline } from 'react-icons/io5';
import { LiaExternalLinkAltSolid } from 'react-icons/lia';
import TemplatePicture from '../../../../../../assets/img/template image/Picture.png';
import TemplateVideo from '../../../../../../assets/img/template image/video.png';
import TemplateDocs from '../../../../../../assets/img/template image/document.png';
import whatsappBg from "../../../../../../assets/img/template image/wp background.png"


const PreviewSection = ({
  headerType,
  media,
  headerText,
  messageText,
  footerText,
  buttonType,
  quickReplies = [],
  ctaButtons = [],
    variableExamples = {},
}) => {
  const today = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  // console.log("trefm",footerText);
  

 const getMediaPreview = () => {
  if (media instanceof File) {
    return URL.createObjectURL(media);
  }

  if (typeof media === 'string') {
    if (media.endsWith('.jpg') || media.endsWith('.png') || media.endsWith('.jpeg'))
      return media;
    if (media.endsWith('.mp4'))
      return TemplateVideo;
    if (media.endsWith('.pdf') || media.endsWith('.doc') || media.endsWith('.docx'))
      return TemplateDocs;
  }

  switch (media) {
    case 'image':
      return TemplatePicture;
    case 'video':
      return TemplateVideo;
    case 'document':
      return TemplateDocs;
    default:
      return null;
  }
};
const replaceVariables = (text, variableValues) => {
  return text.replace(/{{\d+}}/g, (match) => {
    return variableValues?.[match] || match;
  });
}

  return (
    <Box borderLeft="1px solid #CBD5E0" minHeight="100vh" mt="10" width="40%">
      <Text fontWeight="semibold" fontSize="2xl" mb="4" p="6">Preview</Text>
      <span className="block w-full h-px bg-gray-300"></span>

      <Box width="full" display="flex" flexDirection="column" alignItems="center" mt="10">

        {/* WhatsApp Header */}
        <Flex align="center" justify="space-between" height="62px" width="358px" p="10px" bg="#FFFFFF" roundedTop="2xl" border="1px solid #E1E1E1" borderBottom="none">
          <Flex align="center" gap="2">
            <FcPrevious size={24} />
            <Text color="#007AFF" fontWeight="bold">12</Text>
          </Flex>
          <Flex align="center" gap="3" flex="1" ml="3">
            <Avatar size="sm" name="Logo" bg="gray.400" />
            <Box>
              <Flex align="center" gap="1">
                <Text fontWeight="bold" fontSize="md">Your Company</Text>
                <Icon as={MdVerified} color="green.400" boxSize="4" />
              </Flex>
              <Text fontSize="sm" color="gray.500">Online</Text>
            </Box>
          </Flex>
          <Flex align="center" gap="3">
            <IoVideocamOutline size={20} color="#007AFF" />
            <IoCallOutline size={20} color="#007AFF" />
          </Flex>
        </Flex>

        {/* WhatsApp Body */}
        <Box
          px="4"
          py="2"
          width="358px"
          minH="500px"
          roundedBottom="2xl"
          bgImage={whatsappBg}
          backgroundSize="cover"
          backgroundPosition="center"
          backgroundRepeat="no-repeat"
          border="1px solid #E1E1E1"
          borderTop="none"
        >
          <Flex justify="center" my="4">
            <Box bg="#d8e3f0" px="4" py="1" borderRadius="lg" fontSize="sm" color="gray.600">
              {today}
            </Box>
          </Flex>

          <Box bg="white" borderRadius="lg" p="4" maxW="80%" boxShadow="sm">
            {/* Header Text */}
            {headerType === 'text' && headerText && (
              <Text mb="3" fontWeight="bold">{headerText}</Text>
            )}

            {/* Media Preview */}
            {headerType === 'media' && media && (
              <Image src={getMediaPreview()} w="250px" mx="auto" mb="3" />
            )}

            {/* Message Body */}
            {messageText && (
             <Text mb="3" whiteSpace="pre-line">{replaceVariables(messageText, variableExamples)}</Text>

            )}

            {/* Footer Text */}
            {footerText && (
              <Text color="gray.400" fontSize="sm" mt="3">{footerText}</Text>
            )}

            {/* Quick Reply Buttons */}
            {buttonType === 'quickreply' && quickReplies?.filter(Boolean).length > 0 && (
              <Box mt="3" borderTop="1px solid #ccc">
                <Flex justify="space-around" py="2" borderBottom="1px solid #ccc">
                  {quickReplies.slice(0, 2).map((btn, idx) => (
                    <Text key={idx} color="blue.500" fontWeight="medium" cursor="pointer">
                      {btn}
                    </Text>
                  ))}
                </Flex>
                {quickReplies[2] && (
                  <Flex justify="center" py="2">
                    <Text color="blue.500" fontWeight="medium" cursor="pointer">
                      {quickReplies[2]}
                    </Text>
                  </Flex>
                )}
              </Box>
            )}

            {/* Call to Action Buttons */}
            {buttonType === 'calltoaction' && ctaButtons?.length > 0 && (
              <Box mt="3" borderTop="1px solid #ccc">
                {ctaButtons.map((btn, idx) => (
                  <Flex
                    key={idx}
                    justify="center"
                    align="center"
                    py="2"
                    borderBottom={idx < ctaButtons.length - 1 ? '1px solid #ccc' : 'none'}
                    gap="2"
                  >
                    <Box minW="full" minH="21px" display="flex" justifyContent="center" alignItems="center">
                      <Text
                        w="full"
                        color="#007AFF"
                        fontWeight="medium"
                        cursor="pointer"
                        display="flex"
                        justifyContent="center"
                        alignItems="center"
                        gap="4px"
                      >
                        {btn?.type === 'callNumber' ? (
                          <IoCallOutline color="#007AFF" />
                        ) : (
                          <LiaExternalLinkAltSolid color="#007AFF" />
                        )}
                        {btn?.text}
                      </Text>
                    </Box>
                  </Flex>
                ))}
              </Box>
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default PreviewSection;
