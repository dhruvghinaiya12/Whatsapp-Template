import React, { useState, useEffect } from 'react';
import {
  Box,
  Flex,
  Input,
  FormControl,
  FormLabel,
  RadioGroup,
  Radio,
  Stack,
  Select,
  Button,
} from '@chakra-ui/react';
import { useDispatch, useSelector } from 'react-redux';
import logo from 'assets/img/mizoLogo.png';
import { getTemplates } from '../../../../../redux/actions/template.action';
import {
  getAllGroup,
  getAllGroupDropdown,
  GetGroupById,
} from '../../../../../redux/actions/group.action';
import TemplateList from '../Tamplates/TemplateList';
import CampaignMediaUploadModal from './utils/CampaignMediaUploadModal';
import { getApiSetup } from '../../../../../redux/actions/apiSetup.action';
import { getAllExportContacts } from '../../../../../redux/actions/contact.action';
import { CreateCampiagn } from '../../../../../redux/actions/campaign.action';
import VariableMappingModal from './utils/VariableMappingModal';
import { useNavigate, useLocation } from 'react-router-dom';

const CreateCampaign = () => {
  const [loader, setLoader] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [campaignName, setCampaignName] = useState('');
  const [ownerName, setOwnerName] = useState('SmartX');
  const [fromNumber, setFromNumber] = useState('');
  const [recipientType, setRecipientType] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [isSampleModalOpen, setIsSampleModalOpen] = useState(false);
  const [mediaUrl, setMediaUrl] = useState(null);
  const [showVariableModal, setShowVariableModal] = useState(false);
  const [variableMappings, setVariableMappings] = useState({});
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');

  const dispatch = useDispatch();

  const templateState = useSelector((state) => state.template || {});
  const templates = templateState?.getTemplates?.data?.data || [];
  const approvedTemplates = templates.filter((t) => t.status === 'APPROVED');
  const contacts = useSelector(
    (state) => state.contact?.getAllExportContacts?.data || [],
  );
  const groups = useSelector((state) => state.group?.getAllGroupDropdown?.data || []);
  const groupById = useSelector((state) => state.group?.getGroupById || {});
  const apiSetupState = useSelector((state) => state.apiSetup || {});
  const apiSetup = apiSetupState?.getApiSetup?.data;
  console.log('apiSetup', apiSetup);

  const navigate = useNavigate();

  const variableFields = React.useMemo(() => {
    const allContacts =
      recipientType === 'contacts' ? contacts : groupById?.contactIds || [];

    const fieldSet = new Set();

    allContacts.forEach((contact) => {
      const keys = Object.keys(contact || {});

      if (keys.includes('fname')) fieldSet.add('firstName');
      if (keys.includes('lname')) fieldSet.add('lastName');

      if (contact.fname && contact.lname) {
        fieldSet.add('fullName');
      }
    });

    return Array.from(fieldSet);
  }, [recipientType, contacts, groupById?.contactIds]);

  useEffect(() => {
    // setLoader(true);
    const fetchData = async () => {
      try {
        await dispatch(getTemplates());
        await dispatch(getApiSetup());
        await dispatch(getAllExportContacts());
        await dispatch(getAllGroup());
        await dispatch(getAllGroupDropdown());
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        // setLoader(false);
      }
    };
    fetchData();
  }, [dispatch]);

  useEffect(() => {
    if (apiSetup?.registeredNumber) {
      setFromNumber(apiSetup.registeredNumber);
      setOwnerName(apiSetup.name);
    }
  }, [apiSetup?.registeredNumber]);

  useEffect(() => {
    if (recipientType === 'groups' && selectedGroup) {
      dispatch(GetGroupById(selectedGroup));
    }
  }, [recipientType, selectedGroup, dispatch]);

  const handleTemplateSelect = (template) => {
    setSelectedTemplate(template);
    setMediaUrl(null);
    const header = template.components.find((c) => c.type === 'HEADER');
    const isMedia = ['IMAGE', 'VIDEO', 'DOCUMENT'].includes(header?.format);
    if (isMedia) {
      setIsSampleModalOpen(true);
    }
  };

  const handleCancel = () => {
    setCampaignName('');
    setOwnerName(apiSetup?.name || '');
    setFromNumber(apiSetup?.registeredNumber || '');
    setRecipientType('');
    setSelectedGroup('');
    setSelectedTemplate(null);
    setMediaUrl(null);
    setVariableMappings({});
    setScheduledAt('');
  };

  const buildCampaignPayload = ({
    campaignName,
    selectedTemplate,
    recipientType,
    contacts,
    groupById,
    variableMappings,
    mediaUrl,
    uploadedFileName,
    scheduledAt,
  }) => {
    let contactGroup = [];
    let allContacts = [];

    if (recipientType === 'contacts') {
      allContacts = contacts.filter((c) => c.isSubscribed);
      contactGroup = allContacts.map((c) => c.phoneNumber);
    } else if (recipientType === 'groups') {
      allContacts = (groupById?.contactIds || []).filter((c) => c.isSubscribed);
      contactGroup = allContacts.map((c) => c.phoneNumber);
    }

    const header = selectedTemplate.components.find((c) => c.type === 'HEADER');
    const format = header?.format;
    const hasVariables = /{{\d+}}/.test(
      selectedTemplate.components.find((c) => c.type === 'BODY')?.text || '',
    );

    let parameters = [];

    const getFieldValue = (contact, index) => {
      const mapping = variableMappings[index];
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

    if (['IMAGE', 'VIDEO', 'DOCUMENT'].includes(format) && mediaUrl) {
      if (hasVariables && Object.keys(variableMappings).length > 0) {
        parameters = allContacts.map((contact) => {
          const bodyParams = Object.keys(variableMappings)
            .sort((a, b) => +a - +b)
            .map((index) => getFieldValue(contact, index));

          return {
            header: {
              type: format.toLowerCase(),
              value: mediaUrl,
              filename: uploadedFileName,
            },
            body: bodyParams,
          };
        });
      } else {
        parameters = contactGroup.map(() => ({
          header: {
            type: format.toLowerCase(),
            value: mediaUrl,
            filename: uploadedFileName,
          },
          body: [],
        }));
      }
    } else if (hasVariables && Object.keys(variableMappings).length > 0) {
      parameters = allContacts.map((contact) => {
        const bodyParams = Object.keys(variableMappings)
          .sort((a, b) => +a - +b)
          .map((index) => getFieldValue(contact, index));
        return { body: bodyParams };
      });
    } else if (selectedTemplate.components?.some((c) => c.type === 'BODY')) {
      parameters = contactGroup.map(() => ({ body: [] }));
    }

    // return {
    //   name: campaignName,
    //   templateId: selectedTemplate.id || selectedTemplate.templateId,
    //   templateName: selectedTemplate.name,
    //   language: selectedTemplate.language || selectedTemplate.languageCode,
    //   contactGroup,
    //   fromNumberId: fromNumber,
    //   parameters,
    // };
    // Include scheduledAt in the payload if provided

    const payload = {
      name: campaignName,
      templateId: selectedTemplate.id || selectedTemplate.templateId,
      templateName: selectedTemplate.name,
      language: selectedTemplate.language || selectedTemplate.languageCode,
      contactGroup,
      fromNumberId: fromNumber,
      parameters,
    };
    if (scheduledAt) {
      payload.scheduledAt = new Date(scheduledAt).toISOString();
    }
    return payload;
  };

  const handleSave = async () => {
    if (!selectedTemplate || !recipientType) return;
    // Validate scheduledAt if provided

    if (scheduledAt) {
      const scheduledDate = new Date(scheduledAt);
      const now = new Date();
      if (scheduledDate <= now) {
        console.error('Scheduled time must be in the future');
        return;
      }
    }
    // setLoader(true);
    try {
      const payload = buildCampaignPayload({
        campaignName,
        selectedTemplate,
        recipientType,
        contacts,
        groupById,
        variableMappings,
        mediaUrl,
        uploadedFileName,
        scheduledAt,
      });

      await dispatch(CreateCampiagn(payload));
      console.log(payload);

      handleCancel();
      navigate('/master/CreateCampaign', { replace: true });
      // setLoader(false);
    } catch (error) {
      console.error('Error creating campaign:', error);
      // setLoader(false);
    }
  };

  const body = selectedTemplate?.components?.find(
    (c) => c.type === 'BODY',
  )?.text;
  const hasVariables = /{{\d+}}/.test(body);

  return (
    <>
      {/* {loader && (
                <div className="loaderAdd">
                    <div className="loader_line">
                        <img src={logo} className="w-[130px]" alt="Loading" />
                    </div>
                </div>
            )} */}

      <Box position="relative" minHeight="100vh" bg="#f9f9f9" pb="100px">
        <Box p="6" mt="5" pt="12">
          <Flex gap="6" mb="8" flexWrap="wrap">
            <FormControl isRequired w={{ base: '100%', md: '30%' }}>
              <FormLabel>Campaign Name</FormLabel>
              <Input
                value={campaignName}
                onChange={(e) => setCampaignName(e.target.value)}
                placeholder="Enter campaign name"
              />
            </FormControl>

            <FormControl isRequired w={{ base: '100%', md: '30%' }}>
              <FormLabel>Campaign Owner Name</FormLabel>
              <Input
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="Enter owner name"
              />
            </FormControl>

            <FormControl w={{ base: '100%', md: '30%' }}>
              <FormLabel>From Number</FormLabel>
              <Input
                value={fromNumber}
                onChange={(e) => setFromNumber(e.target.value)}
                placeholder="Enter from number"
              />
            </FormControl>
          </Flex>

          <Box p="4" borderRadius="md" mb="8" bg="white">
            <FormControl>
              <FormLabel fontWeight="bold">Select Recipients</FormLabel>
              <RadioGroup value={recipientType} onChange={setRecipientType}>
                <Stack direction="column" spacing="3">
                  <Radio value="contacts">
                    All Contacts ({contacts.length})
                  </Radio>
                  <Radio value="groups">All Groups</Radio>
                </Stack>
              </RadioGroup>
            </FormControl>

            {recipientType === 'groups' && (
              <FormControl mt="4">
                <FormLabel>Select Group</FormLabel>
                <Select width="50%"
                  value={selectedGroup}
                  onChange={(e) => setSelectedGroup(e.target.value)}
                >
                  <option value="" disabled>
                    Select group
                  </option>
                  {groups.map((group) => (
                    <option 
                      key={group.id || group._id}
                      value={group.id || group._id}
                    >
                      {group.name}
                    </option>
                  ))}
                </Select>
              </FormControl>
            )}
            <FormControl w={{ base: '100%', md: '30%' }}>
              <FormLabel>Schedule Campaign</FormLabel>
              <Input
                type="datetime-local"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                placeholder="Select date & time"
              />
            </FormControl>
          </Box>

          {approvedTemplates.length === 0 ? (
            <Box bg="gray.100" p="4" borderRadius="md" color="gray.600">
              No approved templates available.
            </Box>
          ) : (
            <TemplateList
              templates={approvedTemplates}
              isOpen={isOpen}
              setIsOpen={setIsOpen}
              showDelete={false}
              showRadio={true}
              selectedTemplate={selectedTemplate}
              onTemplateSelect={handleTemplateSelect}
            />
          )}
        </Box>

        {/* {selectedTemplate && (
                    <CampaignMediaUploadModal
                        key={selectedTemplate.id || selectedTemplate.name}
                        isOpen={isSampleModalOpen}
                        onClose={() => setIsSampleModalOpen(false)}
                        onCloseWithoutUpload={() => setSelectedTemplate(null)}
                        headerFormat={selectedTemplate.components.find(c => c.type === 'HEADER')?.format || ''}
                        onUploadSuccess={({ mediaId, fileName }) => {
                            setMediaUrl(mediaId);
                            setUploadedFileName(fileName);
                        }}
                    />
                )} */}
        {selectedTemplate && (
          <CampaignMediaUploadModal
            key={selectedTemplate.id || selectedTemplate.name}
            isOpen={isSampleModalOpen}
            onClose={() => setIsSampleModalOpen(false)}
            onCloseWithoutUpload={() => setSelectedTemplate(null)}
            headerFormat={
              selectedTemplate.components.find((c) => c.type === 'HEADER')
                ?.format || ''
            }
            selectedTemplate={selectedTemplate} // Add this prop
            onUploadSuccess={({ mediaId, fileName }) => {
              setMediaUrl(mediaId);
              setUploadedFileName(fileName);
            }}
          />
        )}

        <VariableMappingModal
          isOpen={showVariableModal}
          onClose={() => setShowVariableModal(false)}
          messageBody={body}
          variableFields={variableFields}
          onSave={(mappings) => {
            setVariableMappings(mappings);
          }}
        />

        <Flex
          position="fixed"
          bottom="0"
          left={{ base: 0, xl: '300px' }}
          width={{ base: '100%', xl: 'calc(100% - 300px)' }}
          bg="white"
          py="4"
          px="6"
          justify="flex-end"
          borderTop="1px solid #e2e8f0"
          zIndex="20"
          boxShadow="0 -1px 6px rgba(0, 0, 0, 0.1)"
        >
          <Flex gap="4" align="center">
            <Button
              variant="outline"
              colorScheme="gray"
              onClick={handleCancel}
              rounded="full"
              px="6"
            >
              Cancel
            </Button>
            {hasVariables && (
              <Button
                onClick={() => setShowVariableModal(true)}
                colorScheme="blue"
                rounded="full"
                px="6"
              >
                Add Variables
              </Button>
            )}
            <Button
              colorScheme="green"
              onClick={handleSave}
              rounded="full"
              px="6"
              isDisabled={!campaignName || !selectedTemplate}
            >
              Send
            </Button>
          </Flex>
        </Flex>
      </Box>
    </>
  );
};

export default CreateCampaign;
