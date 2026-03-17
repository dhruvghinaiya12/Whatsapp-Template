import React from 'react';
import {
    Modal,
    ModalOverlay,
    ModalContent,
    ModalHeader,
    ModalCloseButton,
    ModalBody,
    ModalFooter,
    Button,
    Select,
    Input,
    Text,
    Box,
    Flex
} from '@chakra-ui/react';


const VariableMappingModal = ({ isOpen, onClose, messageBody = '', onSave, variableFields = [] }) => {
    const [mappings, setMappings] = React.useState({});

    const handleFieldChange = (index, field) => {
        setMappings((prev) => ({
            ...prev,
            [index]: {
                ...prev[index],
                field
            }
        }));
    };

    const handleDefaultChange = (index, value) => {
        setMappings((prev) => ({
            ...prev,
            [index]: {
                ...prev[index],
                default: value
            }
        }));
    };

    const renderMessageWithInlineControls = () => {
        const parts = messageBody.split(/({{\d+}})/g);

        return (
            <Flex wrap="wrap" align="center" gap="2" flexWrap="wrap" fontSize="md">
                {parts.map((part, i) => {
                    const match = part.match(/{{(\d+)}}/);
                    if (match) {
                        const index = match[1];
                        return (
                            <Flex key={i} align="center" gap="1">
                                <Select
                                    placeholder="Select field"
                                    value={mappings[index]?.field || ''}
                                    onChange={(e) => handleFieldChange(index, e.target.value)}
                                    size="sm"
                                    borderRadius="full"
                                    border="1px solid #3182CE"
                                    width="auto"
                                >
                                    {variableFields.map((field) => (
                                        <option key={field} value={field}>
                                            {field.charAt(0).toUpperCase() + field.slice(1)}
                                        </option>
                                    ))}
                                </Select>
                                <Text fontWeight="semibold" color="gray.600">OR</Text>
                                <Input
                                    placeholder="Default Value"
                                    size="sm"
                                    width="auto"
                                    borderBottom="1px dotted gray"
                                    borderRadius="none"
                                    value={mappings[index]?.default || ''}
                                    onChange={(e) => handleDefaultChange(index, e.target.value)}
                                />
                            </Flex>
                        );
                    }

                    return (
                        <Text key={i} as="span">
                            {part}
                        </Text>
                    );
                })}
            </Flex>
        );
    };

    const handleSave = () => {
        onSave(mappings);
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} size="xl">
            <ModalOverlay />
            <ModalContent bg="white">
                <ModalHeader>Map Template Variables</ModalHeader>
                <ModalCloseButton />
                <ModalBody>
                    <Text mb={4}>
                        Customize the message by mapping fields to variables. You can also provide a fallback default.
                    </Text>
                    <Box p={2} border="1px solid #e2e8f0" borderRadius="md" bg="gray.50">
                        {renderMessageWithInlineControls()}
                    </Box>
                </ModalBody>
                <ModalFooter>
                    <Button onClick={onClose} variant="ghost" mr={3}>
                        Cancel
                    </Button>
                    <Button colorScheme="green" onClick={handleSave}>
                        Save
                    </Button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
};

export default VariableMappingModal;
