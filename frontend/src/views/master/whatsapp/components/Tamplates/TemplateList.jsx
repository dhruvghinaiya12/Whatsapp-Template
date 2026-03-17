const { SimpleGrid } = require("@chakra-ui/react");
const { default: DeleteConfirmModal } = require("../commonDeleteModal/DeleteConfirmModal");
const { default: TemplateCard } = require("./TemplateCard");

const TemplateList = ({
  templates,
  isOpen,
  setIsOpen,
  confirmDelete,
  handleConfirmDelete,
  showDelete = true,
  showRadio = true,
  selectedTemplate,
  onTemplateSelect,
}) => {
  return (
    <>
      <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing="6" w="100%" mt="6">
        {templates.map((template, index) => (
          <TemplateCard
            key={index}
            template={template}
            onDelete={() => confirmDelete(template.name)}
            showDelete={showDelete}
            showRadio={showRadio}
            radioValue={template.name}
            selectedValue={selectedTemplate?.name}
            onRadioChange={() => onTemplateSelect(template)}
            isSelected={selectedTemplate?.name === template.name}
          />
        ))}
      </SimpleGrid>

      {isOpen && (
        <DeleteConfirmModal
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          onConfirm={handleConfirmDelete}
        />
      )}
    </>
  );
};

export default TemplateList