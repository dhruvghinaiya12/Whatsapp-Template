import React from 'react';
import {
  Box,
  Text,
  Select,
  RadioGroup,
  Radio,
  Image,
  Input,
  Flex,
} from '@chakra-ui/react';
import TemplatePicture from '../../../../../../assets/img/template image/Picture.png';
import TemplateVideo from '../../../../../../assets/img/template image/video.png';
import TemplateDocs from '../../../../../../assets/img/template image/document.png';

const HeaderSection = ({
  templateLanguage,
  setTemplateLanguage,
  languageOptions = [],
  categoryOption = [],
  headerType,
  setHeaderType,
  headerFormat,
  setHeaderFormat,
  setMedia,
  headerText,
  setHeaderText,
}) => {
  return (
    <>
      <Box mt="3">
        <Text fontSize="xl">Template Language</Text>
        <Select
          value={templateLanguage}
          onChange={(e) => setTemplateLanguage(e.target.value)}
          bg="white"
          rounded="2xl"
        >
          {(languageOptions || []).map((option, idx) => (
            <option key={idx} value={option.value}>
              {option.language}
            </option>
          ))}
        </Select>
      </Box>

      <Box mt="3">
        <Text fontSize="xl">Template Category</Text>
        <Select bg="white" rounded="2xl">
          {(categoryOption || []).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </Box>

      <Box mt="3">
        <Text fontSize="xl">Header (Optional)</Text>
        <Select
          value={headerType}
          onChange={(e) => {
            const selectedType = e.target.value;
            setHeaderType(selectedType);
            if (selectedType === 'text') {
              setMedia(null);
            } else if (selectedType === 'media') {
              setHeaderText('');
            } else if (selectedType === 'none') {
              setHeaderText('');
              setMedia(null);
            }
          }}
          bg="white"
          rounded="2xl"
        >
          <option value="none">None</option>
          <option value="text">Text</option>
          <option value="media">Media</option>
        </Select>
      </Box>
      {headerType === 'media' && (
        <Box mt="3" display="flex" justifyContent="center">
          <RadioGroup
            onChange={(value) => setHeaderFormat(value.toUpperCase())}
            value={headerFormat?.toLowerCase()}
          >
            <Flex gap="4">
              {['image', 'video', 'document'].map((type) => (
                <Box
                  key={type}
                  rounded="md"
                  w="230px"
                  h="230px"
                  textAlign="center"
                  border="1px solid #e0e0e0"
                  bg="#fff"
                  cursor="pointer"
                  onClick={() => setHeaderFormat(type.toUpperCase())}
                >
                  <Radio value={type} mt="2" ml="2" />
                  <Image
                    src={
                      type === 'image'
                        ? TemplatePicture
                        : type === 'video'
                        ? TemplateVideo
                        : TemplateDocs
                    }
                    w="200px"
                    pt="4"
                    mx="auto"
                    alt={`${type} icon`}
                  />
                  <Text
                    mt="1"
                    fontWeight="bold"
                    color="#2f30329e"
                    textTransform="capitalize"
                  >
                    {type}
                  </Text>
                </Box>
              ))}
            </Flex>
          </RadioGroup>
        </Box>
      )}

      {headerType === 'text' && (
        <Box mt="3">
          <Input
            type="text"
            placeholder="Enter Header Text"
            value={headerText}
            onChange={(e) => setHeaderText(e.target.value)}
            bg="white"
            rounded="2xl"
          />
        </Box>
      )}
    </>
  );
};

export default HeaderSection;
