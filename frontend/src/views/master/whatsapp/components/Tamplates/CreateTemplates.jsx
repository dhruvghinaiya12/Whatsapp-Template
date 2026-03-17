import React, { useState } from 'react';
import { BASEURL } from '../../../../../baseUrl';
import {
  Box,
  Button,
  Input,
  Text,
  Textarea,
  useDisclosure,
} from '@chakra-ui/react';
import HeaderSection from './utils/HeaderSection';
import ButtonSection from './utils/ButtonSection';
import PreviewSection from './utils/PreviewSection';
import { useDispatch } from 'react-redux';
import { createTemplate } from '../../../../../redux/actions/template.action';
import AddSampleModal from './utils/AddSampleModal';

const CreateTemplates = () => {
  const [loader, setLoader] = useState(false);
  const [bodyVariableExamples, setBodyVariableExamples] = useState({});
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [isFormTouched, setIsFormTouched] = useState(false);

  const initialTemplate = {
    name: '',
    language: 'en_US',
    category: 'utility',
    header: {
      type: 'none',
      format: '',
      text: '',
      media: null,
    },
    body: {
      text: 'Hi {{1}}, \n\nyour order number {{2}} has been shipped. You can expect delivery within {{3}} days. Track your shipment using the link below.',
    },
    footer: {
      text: 'Thank you for shopping with us.',
    },
    buttons: {
      type: 'none',
      quickReplies: [''],
      ctaButtons: [
        {
          type: 'callNumber',
          text: '',
          country: '91',
          phone: '',
          urlType: 'static',
          websiteUrl: '',
        },
      ],
    },
  };

  const [template, setTemplate] = useState(initialTemplate);

  const dispatch = useDispatch();

  const updateField = (section, field, value) => {
    setIsFormTouched(true);
    setTemplate((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  };

  const setHeaderType = (val) => {
    setIsFormTouched(true);
    setTemplate((prev) => {
      const isMedia = val === 'media';
      return {
        ...prev,
        header: {
          ...prev.header,
          type: val,
          format: isMedia ? prev.header.format || 'IMAGE' : 'TEXT',
          text: isMedia ? '' : prev.header.text,
          media: isMedia ? null : undefined,
        },
      };
    });
  };

  const updateButtonType = (value) => {
    setIsFormTouched(true);
    setTemplate((prev) => ({
      ...prev,
      buttons: {
        type: value,
        quickReplies: value === 'quickreply' ? [''] : [],
        ctaButtons:
          value === 'calltoaction'
            ? [
                {
                  type: 'callNumber',
                  text: '',
                  country: '91',
                  phone: '',
                  urlType: 'static',
                  websiteUrl: '',
                },
              ]
            : [],
      },
    }));
  };

  const handleQuickReplyChange = (value, idx) => {
    setIsFormTouched(true);
    const updated = [...template.buttons.quickReplies];
    updated[idx] = value;
    updateField('buttons', 'quickReplies', updated);
  };

  const handleAddQuickReply = () => {
    setIsFormTouched(true);
    if (template.buttons.quickReplies.length < 3) {
      updateField('buttons', 'quickReplies', [
        ...template.buttons.quickReplies,
        '',
      ]);
    }
  };

  const handleCTATypeChange = (idx, value) => {
    setIsFormTouched(true);
    const updated = [...template.buttons.ctaButtons];
    updated[idx].type = value;
    if (updated.length === 2) {
      const otherIdx = idx === 0 ? 1 : 0;
      updated[otherIdx].type =
        value === 'callNumber' ? 'visitwebsite' : 'callNumber';
    }
    updateField('buttons', 'ctaButtons', updated);
  };

  const handleCTAInputChange = (idx, field, value) => {
    setIsFormTouched(true);
    const updated = [...template.buttons.ctaButtons];
    updated[idx][field] = value;
    updateField('buttons', 'ctaButtons', updated);
  };

  const handleAddCTAButton = () => {
    setIsFormTouched(true);
    if (template.buttons.ctaButtons.length < 2) {
      const newType =
        template.buttons.ctaButtons[0].type === 'callNumber'
          ? 'visitwebsite'
          : 'callNumber';
      updateField('buttons', 'ctaButtons', [
        ...template.buttons.ctaButtons,
        {
          type: newType,
          text: '',
          country: '91',
          phone: '',
          urlType: 'static',
          websiteUrl: '',
        },
      ]);
    }
  };

  const handleCancel = () => {
    setTemplate(initialTemplate);
    setBodyVariableExamples({});
    setIsFormTouched(false);
  };

  const handleCreateTemplate = async () => {
    setLoader(true);

    const { name, language, category, header, body, footer, buttons } = template;
    const components = [];

    const uploadSampleMedia = async (file, format) => {
      try {
        const formData = new FormData();
        formData.append('mediaType', format.toLowerCase());
        formData.append('file', file);
        const token = localStorage.getItem('token');
        const res = await fetch(`${BASEURL}/media/upload-sample-media`, {
          method: 'POST',
          body: formData,
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        console.log('res', res);
        
        const result = await res.json();
        return result?.media_id || '';
      } catch (error) {
        console.error('Media upload failed:', error);
        return '';
      }
    };

    if (header.type !== 'none') {
      if (header.type === 'text') {
        components.push({
          type: 'HEADER',
          format: 'TEXT',
          text: header.text,
        });
      } else if (header.type === 'media') {
        const format = header.format?.toUpperCase();
        let mediaId = '';

        if (header.mediaFile) {
          mediaId = await uploadSampleMedia(header.mediaFile, format);
        }

        components.push({
          type: 'HEADER',
          format: format,
          example: {
            header_handle: [mediaId],
          },
        });
      }
    }

    if (body.text) {
      const bodyComponent = {
        type: 'BODY',
        text: body.text,
      };

      const vars = body.text.match(/{{\d+}}/g);
      if (vars?.length) {
        const uniqueVars = [...new Set(vars)];
        bodyComponent.example = {
          body_text: [
            uniqueVars.map(
              (v) =>
                bodyVariableExamples[v] || `Example ${v.replace(/[{}]/g, '')}`,
            ),
          ],
        };
      }

      components.push(bodyComponent);
    }

    if (footer.text) {
      components.push({
        type: 'FOOTER',
        text: footer.text,
      });
    }

    if (buttons.type !== 'none') {
      const buttonComponent = { type: 'BUTTONS', buttons: [] };

      if (buttons.type === 'quickreply') {
        buttonComponent.buttons = buttons.quickReplies
          .filter((text) => text.trim())
          .map((text) => ({ type: 'QUICK_REPLY', text }));
      } else if (buttons.type === 'calltoaction') {
        buttons.ctaButtons.forEach((btn) => {
          if (btn.type === 'callNumber' && btn.text.trim()) {
            buttonComponent.buttons.push({
              type: 'PHONE_NUMBER',
              text: btn.text,
              phone_number: `${btn.country}${btn.phone}`,
            });
          } else if (btn.type === 'visitwebsite' && btn.text.trim()) {
            buttonComponent.buttons.push({
              type: 'URL',
              text: btn.text,
              url: btn.websiteUrl,
            });
          }
        });
      }

      if (buttonComponent.buttons.length > 0) {
        components.push(buttonComponent);
      }
    }

    const isMediaHeader =
      header.type === 'media' &&
      ['IMAGE', 'VIDEO', 'DOCUMENT'].includes(header.format?.toUpperCase());

    const payload = {
      name,
      language,
      category: isMediaHeader ? 'MARKETING' : category.toUpperCase(),
      components,
    };

    console.log('Payload to send:', JSON.stringify(payload, null, 2));

    try {
      await dispatch(createTemplate(payload));
      setTemplate(initialTemplate);
      setBodyVariableExamples({});
      setIsFormTouched(false);
    } catch (error) {
      console.error('Error creating template:', error);
    } finally {
      setLoader(false);
    }
  };

  const handleSampleDone = (mediaType, file) => {
    if (file instanceof File) {
      const fileUrl = URL.createObjectURL(file);
      setIsFormTouched(true);
      setTemplate((prev) => ({
        ...prev,
        header: {
          ...prev.header,
          media: fileUrl,
          mediaFile: file,
          format: mediaType?.toUpperCase(),
        },
      }));
    } else {
      setTemplate((prev) => ({
        ...prev,
        header: {
          ...prev.header,
          media: null,
          mediaFile: null,
        },
      }));
    }
  };

  const isSaveDisabled = () => {
    // Basic template validation
    if (!template.name.trim() || template.name.includes(' ')) return true;
    if (!template.body.text.trim()) return true;

    // Header validation
    if (template.header.type === 'text' && !template.header.text.trim())
      return true;
    if (
      template.header.type === 'media' &&
      (!template.header.format || !template.header.media)
    )
      return true;

    // Quick reply validation
    if (template.buttons.type === 'quickreply') {
      const hasValidQuickReply = template.buttons.quickReplies.some((reply) =>
        reply.trim(),
      );
      if (!hasValidQuickReply) return true;
    }

    // CTA button validation
    if (template.buttons.type === 'calltoaction') {
      // Only validate non-empty CTA buttons
      const validButtons = template.buttons.ctaButtons.filter((btn) =>
        btn.text.trim(),
      );
      if (validButtons.length === 0) return true; // At least one button must have text

      for (const btn of validButtons) {
        if (btn.type === 'callNumber' && (!btn.country.trim() || !btn.phone.trim()))
          return true;
        if (btn.type === 'visitwebsite' && !btn.websiteUrl.trim()) return true;
      }
    }

    // return false;
  };

  const languageOptions = [
    { language: 'English (US)', value: 'en_US' },
    { language: 'Português (BR)', value: 'pt_BR' },
    { language: 'Bahasa Indonesia', value: 'id' },
    { language: 'English', value: 'us' },
  ];

  const categoryOption = [
    { label: 'Authentication', value: 'authentication' },
    { label: 'Marketing', value: 'marketing' },
    { label: 'Utility', value: 'utility' },
  ];

  const buttonOptions = [
    { label: 'None', value: 'none' },
    { label: 'Quick Reply', value: 'quickreply' },
    { label: 'Call to Action', value: 'calltoaction' },
  ];

  return (
    <>
      {loader && (
        <div className="loaderAdd">
          <div className="loader_line">
            <img src={localStorage.getItem('logo')} className="w-[130px]" alt="Loading" />
          </div>
        </div>
      )}

      <Box bg="#F7F7FC" display="flex">
        <Box p="6" mt="14" bg="#F7F7FC" minHeight="100vh" width={'60%'}>
          <Box mt="4">
            <Text fontSize="lg">
              <strong className="font-semibold text-lg">Note : </strong> Special
              characters and space are not allowed in the template name. <br />
              you can use the underscore "_" for the template name.
            </Text>
          </Box>
          <Box mt="3">
            <Text fontSize="xl">Template Name</Text>
            <Input
              type="text"
              value={template.name}
              onChange={(e) => {
                setIsFormTouched(true);
                setTemplate({ ...template, name: e.target.value });
              }}
              bg="white"
              rounded="2xl"
              onKeyDown={(e) => e.key === ' ' && e.preventDefault()}
            />
          </Box>

          <HeaderSection
            templateLanguage={template.language}
            setTemplateLanguage={(lang) => {
              setIsFormTouched(true);
              setTemplate({ ...template, language: lang });
            }}
            languageOptions={languageOptions}
            categoryOption={categoryOption}
            headerType={template.header.type}
            setHeaderType={setHeaderType}
            headerText={template.header.text}
            setHeaderText={(val) => updateField('header', 'text', val)}
            media={template.header.media}
            setMedia={(fileUrl, format) => {
              setIsFormTouched(true);
              setTemplate((prev) => ({
                ...prev,
                header: {
                  ...prev.header,
                  media: fileUrl,
                  format: format?.toUpperCase() || 'IMAGE',
                },
              }));
            }}
            headerFormat={template.header.format}
            setHeaderFormat={(val) => updateField('header', 'format', val)}
          />
          <Box mt="3">
            <Text fontSize="xl">Message</Text>
            <Textarea
              placeholder="Enter message body"
              value={template.body.text}
              onChange={(e) => {
                setIsFormTouched(true);
                updateField('body', 'text', e.target.value);

                const matches = e.target.value.match(/{{\d+}}/g);
                const uniqueVars = [...new Set(matches || [])];

                const updatedExamples = {};
                uniqueVars.forEach((v) => {
                  if (bodyVariableExamples[v]) {
                    updatedExamples[v] = bodyVariableExamples[v];
                  } else {
                    updatedExamples[v] = '';
                  }
                });
                setBodyVariableExamples(updatedExamples);
              }}
              bg="white"
              rounded="2xl"
            />
          </Box>
          <Box mt="3">
            <Text fontSize="xl">Footer (Optional)</Text>
            <Input
              placeholder="Enter footer"
              value={template.footer.text}
              onChange={(e) => updateField('footer', 'text', e.target.value)}
              bg="white"
              rounded="2xl"
            />
          </Box>

          <ButtonSection
            buttonType={template.buttons.type}
            setButtonType={updateButtonType}
            buttonOptions={buttonOptions}
            quickReplies={template.buttons.quickReplies}
            ctaButtons={template.buttons.ctaButtons}
            handleQuickReplyChange={handleQuickReplyChange}
            handleAddQuickReply={handleAddQuickReply}
            handleCTATypeChange={handleCTATypeChange}
            handleCTAInputChange={handleCTAInputChange}
            handleAddCTAButton={handleAddCTAButton}
          />
        </Box>

        <PreviewSection
          headerType={template.header.type}
          headerText={template.header.text}
          media={template.header.mediaFile || template.header.media}
          messageText={template.body.text}
          footerText={template.footer.text}
          buttonType={template.buttons.type}
          quickReplies={template.buttons.quickReplies}
          ctaButtons={template.buttons.ctaButtons}
          variableExamples={bodyVariableExamples}
        />
      </Box>

      <AddSampleModal
        isOpen={isOpen}
        onClose={onClose}
        mediaType={template.header.format?.toLowerCase()}
        messageText={template.body.text}
        headerType={template.header.type}
        media={template.header.media}
        headerText={template.header.text}
        footerText={template.footer.text}
        buttonType={template.buttons.type}
        quickReplies={template.buttons.quickReplies}
        ctaButtons={template.buttons.ctaButtons}
        onDone={handleSampleDone}
        bodyVariableExamples={bodyVariableExamples}
        setBodyVariableExamples={setBodyVariableExamples}
      />

      <Box
        position="fixed"
        bottom="0"
        left={{ base: 0, xl: '300px' }}
        width={{ base: '100%', xl: 'calc(100% - 300px)' }}
        height="60px"
        display="flex"
        justifyContent="flex-end"
        alignItems="center"
        gap="5"
        px="6"
        bg="white"
        boxShadow="0 -2px 8px rgba(0, 0, 0, 0.05)"
      >
        <Button
          colorScheme="gray"
          rounded="full"
          px="6"
          fontSize="lg"
          fontWeight="medium"
          isDisabled={!isFormTouched}
          onClick={handleCancel}
        >
          Cancel
        </Button>
        <Button
          bg="#2ecc71"
          color="white"
          _hover={{ bg: '#27ae60' }}
          rounded="full"
          px="6"
          fontSize="lg"
          fontWeight="medium"
          onClick={onOpen}
        >
          Add Sample
        </Button>
        <Button
          bg="#2ecc71"
          color="white"
          _hover={{ bg: '#27ae60' }}
          rounded="full"
          px="6"
          fontSize="lg"
          fontWeight="medium"
          onClick={handleCreateTemplate}
          isDisabled={isSaveDisabled()}
        >
          Save
        </Button>
      </Box>
    </>
  );
};

export default CreateTemplates;