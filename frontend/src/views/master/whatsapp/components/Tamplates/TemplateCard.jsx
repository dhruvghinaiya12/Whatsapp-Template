import React from 'react';
import { Box, Text, Icon, Flex, Image, Radio } from '@chakra-ui/react';
import { FaRegTrashAlt, FaCheckCircle } from 'react-icons/fa';
import TemplatePicture from '../../../../../assets/img/template image/Picture.png';
import TemplateVideo from '../../../../../assets/img/template image/video.png';
import TemplateDocs from '../../../../../assets/img/template image/document.png';

const TemplateCard = ({ template, onDelete, showDelete = true, showRadio = true, radioValue,
    selectedValue, onSelect,
    onRadioChange }) => {
    const body = template.components.find(c => c.type === 'BODY');
    const header = template.components.find(c => c.type === 'HEADER');
    const footer = template.components.find(c => c.type === 'FOOTER');
    const buttons = template.components.find(c => c.type === 'BUTTONS')?.buttons || [];

    const hasCallNow = buttons.some(btn => btn.type === 'PHONE_NUMBER');
    const hasVisitWebsite = buttons.some(btn => btn.type === 'URL');

    const mediaUrl =
        header?.format === 'IMAGE'
            ? TemplatePicture
            : header?.format === 'VIDEO'
                ? TemplateVideo
                : header?.format === 'DOCUMENT'
                    ? TemplateDocs
                    : null;

    return (
        <Box
            bg="white"
            border="1px solid #ccc"
            borderRadius="md"
            p="4"
            boxShadow="sm"
            position="relative"
            display="flex"
            flexDirection="column"
            minHeight="555px"
            maxHeight="100%"
        >
            {(showRadio || showDelete) && (
                <Flex
                    position="absolute"
                    top="2"
                    right="2"
                    align="center"
                    justify="center"
                    gap="2"
                >
                    {showRadio && (
                        <Radio
                            size="lg"
                            colorScheme="blue"
                            cursor="pointer"
                            value={radioValue}
                            isChecked={selectedValue === radioValue}
                            onChange={onRadioChange}
                        />
                    )}
                    {showDelete && (
                        <Icon
                            as={FaRegTrashAlt}
                            color="red.400"
                            cursor="pointer"
                            boxSize="4"
                            onClick={onDelete}
                        />
                    )}
                </Flex>
            )}
            <Text fontWeight="bold" mb="2">
                Name: <span style={{ fontWeight: 'normal' }}>{template.name} ({template.language})</span>
            </Text>

            {template.status !== 'APPROVED' && (
                <Flex align="center" mb="2" color="#e67e22">
                    <Icon as={FaCheckCircle} mr="1" />
                    <Text fontSize="sm">Template Status: {template.status}</Text>
                </Flex>
            )}

            {header?.format === 'TEXT' && (
                <Text fontWeight="bold" mb="2">{header.text}</Text>
            )}

            {mediaUrl && (
                <Flex justify="center" mb="2" pt="4" pb="4">
                    <Image src={mediaUrl} w="200px" borderRadius="md" />
                </Flex>
            )}

            {body && (
                <Text fontSize="sm" mb="2" whiteSpace="pre-wrap" overflowWrap="break-word">
                    {body.text}
                </Text>
            )}

            {footer?.text && (
                <Text fontSize="xs" color="gray.500" mt="2" >
                    {footer.text}
                </Text>
            )}

            {(hasCallNow || hasVisitWebsite) && (
                <Flex mt="auto" pt="2" borderTop="1px solid #eee" gap="2" justifyContent="space-between">
                    <Text
                        color="#2F80ED"
                        // fontWeight="semibold"
                        flex="1"
                        textAlign="center"
                        opacity={hasCallNow ? 1 : 0.4}
                    >
                        Call Now
                    </Text>
                    <Text
                        color="#2F80ED"
                        // fontWeight="semibold"
                        flex="1"
                        textAlign="center"
                        opacity={hasVisitWebsite ? 1 : 0.4}
                    >
                        Visit Website
                    </Text>
                </Flex>
            )}
        </Box>
    );
};

export default TemplateCard;
