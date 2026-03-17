import {
  Flex,
  IconButton,
  Table,
  TableContainer,
  Tbody,
  Td,
  Th,
  Thead,
  Tooltip,
  Tr,
} from '@chakra-ui/react';
import { useState, useEffect } from 'react';
import { FaEdit } from 'react-icons/fa';
import { MdDelete } from 'react-icons/md';
import { PiWarningCircleBold } from 'react-icons/pi';
import { IoMdAdd } from 'react-icons/io';
import { useDispatch, useSelector } from 'react-redux';
import { Button, Form } from 'react-bootstrap';
import Modal from 'react-bootstrap/Modal';
import ReactPaginate from 'react-paginate';
import { IoSearchOutline } from 'react-icons/io5';
import { Formik, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import {
  addSuperAdmin,
  deleteSuperAdmin,
  updateSuperAdmin,
  getSuperAdminById,
  getAllSuperAdmins,
} from '../../../redux/actions/SuperAdmin.action';

const SuperAdminList = () => {
  const dispatch = useDispatch();
  const superAdmins = useSelector((state) => state.superAdmin);

  const [show, setShow] = useState(false);
  const [updateModal, setUpdateModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [selectedSuperAdmin, setSelectedSuperAdmin] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const totalCount = superAdmins?.getAllSuperAdmins?.data?.data?.length || 0;

  const handleAddModalClose = () => setShow(false);
  const handleAddModalOpen = () => setShow(true);

  const handleUpdateModalClose = () => {
    setUpdateModal(false);
    setSelectedSuperAdmin(null);
  };

  const handleUpdateModalOpen = (superAdmin) => {
    setSelectedSuperAdmin(superAdmin);
    setUpdateModal(true);
  };

  const handleDeleteModalClose = () => {
    setDeleteModal(false);
    setSelectedSuperAdmin(null);
  };

  const handleDeleteModalOpen = (superAdmin) => {
    setSelectedSuperAdmin(superAdmin);
    setDeleteModal(true);
  };

  const initialValues = {
    name: '',
    email: '',
    phoneNumber: '',
    password: '',
  };

  const validationSchema = Yup.object().shape({
    name: Yup.string().required('Name is required'),
    email: Yup.string().email('Invalid email').required('Email is required'),
    phoneNumber: Yup.string().required('Phone number is required'),
    password: Yup.string().required('Password is required'),
  });

  useEffect(() => {
    dispatch(getAllSuperAdmins());
  }, [dispatch]);

  const handleSubmit = (values, { resetForm }) => {
    dispatch(addSuperAdmin(values)).then(() => {
      resetForm();
      handleAddModalClose();
      dispatch(getAllSuperAdmins());
    });
  };

  const handleUpdate = (values) => {
    if (selectedSuperAdmin) {
      dispatch(updateSuperAdmin(selectedSuperAdmin._id, values)).then(() => {
        handleUpdateModalClose();
        dispatch(getAllSuperAdmins());
      });
    }
  };

  const handleDelete = () => {
    if (selectedSuperAdmin) {
      dispatch(deleteSuperAdmin(selectedSuperAdmin._id)).then(() => {
        handleDeleteModalClose();
        dispatch(getAllSuperAdmins());
      });
    }
  };

  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
  };

  const renderFormFields = ({
    handleSubmit,
    setFieldValue,
    values,
    handleClose,
  }) => (
    <Form onSubmit={handleSubmit}>
      <Modal.Body>
        <div className="row">
          <div className="col-12">
            <Form.Group className="mb-3">
              <Form.Label>Name</Form.Label>
              <Form.Control
                type="text"
                name="name"
                value={values.name}
                onChange={(e) => setFieldValue('name', e.target.value)}
                placeholder="Enter name"
                className="shadow-none focus:!border-theme-dark"
              />
              <ErrorMessage
                name="name"
                component="div"
                className="text-danger"
              />
            </Form.Group>
          </div>
          <div className="col-12">
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                name="email"
                value={values.email}
                onChange={(e) => setFieldValue('email', e.target.value)}
                placeholder="Enter email"
                className="shadow-none focus:!border-theme-dark"
              />
              <ErrorMessage
                name="email"
                component="div"
                className="text-danger"
              />
            </Form.Group>
          </div>
          <div className="col-12">
            <Form.Group className="mb-3">
              <Form.Label>Phone Number</Form.Label>
              <Form.Control
                type="text"
                name="phoneNumber"
                value={values.phoneNumber}
                onChange={(e) => setFieldValue('phoneNumber', e.target.value)}
                placeholder="Enter phone number"
                className="shadow-none focus:!border-theme-dark"
              />
              <ErrorMessage
                name="phoneNumber"
                component="div"
                className="text-danger"
              />
            </Form.Group>
          </div>
          <div className="col-12">
            <Form.Group className="mb-3">
              <Form.Label>Password</Form.Label>
              <Form.Control
                type="text"
                name="password"
                value={values.password}
                onChange={(e) => setFieldValue('password', e.target.value)}
                placeholder="Enter password"
                className="shadow-none focus:!border-theme-dark"
              />
              <ErrorMessage
                name="password"
                component="div"
                className="text-danger"
              />
            </Form.Group>
          </div>
        </div>
      </Modal.Body>
      <Modal.Footer>
        <Button
          variant="secondary"
          onClick={handleClose}
          className="px-4 bg-transparent border-[1px] text-black border-green-color"
        >
          Close
        </Button>
        <Button type="submit" className="!bg-theme-dark border-0 px-4">
          {selectedSuperAdmin ? 'Update' : 'Add'}
        </Button>
      </Modal.Footer>
    </Form>
  );

  return (
    <>
      <div className="mt-[100px] d-flex justify-content-between">
        <div className="d-flex items-center gap-3">
          <div className="bg-white shadow-shadows py-[8px] px-[20px] rounded-full flex items-center gap-2">
            <IoSearchOutline />
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearch}
              className="w-full outline-none"
              placeholder="Search..."
            />
          </div>
        </div>
        <Button
          onClick={handleAddModalOpen}
          className="!bg-theme-dark fw-bold d-flex align-item-center border-0"
        >
          <IoMdAdd className="mt-1 gap-1" />
          Add Super Admin
        </Button>
      </div>

      <div className="mt-[50px] mb-4">
        <div className="mb-3 flex items-center justify-between mt-5">
          <div className="d-flex align-items-center gap-2">
            <h3 className="fw-bold mb-0">Super Admins List</h3>
          </div>
          <div className="d-flex align-items-center gap-4">
            <span className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm fw-bold">
              Total : <span className="text-theme-dark">{totalCount}</span>
            </span>
          </div>
        </div>

        <TableContainer bg="white" p="4" borderRadius="md" boxShadow="sm">
          <Table size="sm">
            <Thead bg="#03367f">
              <Tr>
                <Th fontSize="md" color="white" minW="150px">
                  Name
                </Th>
                <Th fontSize="md" color="white" minW="200px">
                  Email
                </Th>
                <Th fontSize="md" color="white" minW="150px">
                  Phone
                </Th>
                <Th fontSize="md" color="white" textAlign="center" minW="120px">
                  Action
                </Th>
              </Tr>
            </Thead>
            <Tbody>
              {superAdmins?.getAllSuperAdmins?.data?.data?.length > 0 ? (
                superAdmins.getAllSuperAdmins.data.data.map((admin) => (
                  <Tr key={admin._id} _hover={{ bgColor: '#edf2f7' }}>
                    <Td>{admin.name}</Td>
                    <Td>{admin.email}</Td>
                    <Td>{admin.phoneNumber}</Td>
                    <Td textAlign="center">
                      <Flex gap="2" justify="center">
                        <Tooltip label="Update Admin" placement="top">
                          <IconButton
                            icon={<FaEdit fontSize="lg" color="green" />}
                            size="sm"
                            variant="ghost"
                            aria-label="Update Admin"
                            onClick={() => handleUpdateModalOpen(admin)}
                          />
                        </Tooltip>

                        <Tooltip label="Delete Admin" placement="top">
                          <IconButton
                            icon={<MdDelete fontSize="lg" color="red" />}
                            size="sm"
                            variant="ghost"
                            aria-label="Delete Admin"
                            onClick={() => handleDeleteModalOpen(admin)}
                          />
                        </Tooltip>
                      </Flex>
                    </Td>
                  </Tr>
                ))
              ) : (
                <Tr>
                  <Td colSpan={4} textAlign="center">
                    No Super Admins Found
                  </Td>
                </Tr>
              )}
            </Tbody>
          </Table>
        </TableContainer>
      </div>

      {/* Add Modal */}
      <Modal show={show} onHide={handleAddModalClose}>
        <Modal.Header closeButton>
          <Modal.Title>Add Super Admin</Modal.Title>
        </Modal.Header>
        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
        >
          {(formikProps) =>
            renderFormFields({
              ...formikProps,
              handleClose: handleAddModalClose,
            })
          }
        </Formik>
      </Modal>

      {/* Update Modal */}
      <Modal show={updateModal} onHide={handleUpdateModalClose}>
        <Modal.Header closeButton>
          <Modal.Title>Update Super Admin</Modal.Title>
        </Modal.Header>
        <Formik
          initialValues={{
            name: selectedSuperAdmin?.name || '',
            email: selectedSuperAdmin?.email || '',
            phoneNumber: selectedSuperAdmin?.phoneNumber || '',
            password: selectedSuperAdmin?.plainPassword || '',
          }}
          validationSchema={validationSchema}
          onSubmit={handleUpdate}
          enableReinitialize
        >
          {(formikProps) =>
            renderFormFields({
              ...formikProps,
              handleClose: handleUpdateModalClose,
            })
          }
        </Formik>
      </Modal>

      {/* Delete Modal */}
      <Modal show={deleteModal} onHide={handleDeleteModalClose}>
        <Modal.Body className="p-5">
          <div>
            <PiWarningCircleBold className="text-7xl w-100 text-danger" />
          </div>
          <div className="text-center mt-4">
            <h3>Are You Sure?</h3>
            <p className="text-md">
              Do you really want to delete this super admin?
            </p>
          </div>
          <div className="d-flex justify-content-center gap-3 mt-4">
            <Button
              variant="secondary"
              onClick={handleDeleteModalClose}
              className="px-4 bg-transparent border-[1px] text-black border-green-color"
            >
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDelete} className="px-4">
              Delete
            </Button>
          </div>
        </Modal.Body>
      </Modal>
    </>
  );
};

export default SuperAdminList;

//   Box,
//   Table,
//   TableContainer,
//   Tbody,
//   Td,
//   Th,
//   Thead,
//   Tr,
//   Flex,
//   Text,
//   Input,
//   Button,
//   Checkbox,
//   IconButton,
//   Tooltip,
//   Modal,
//   ModalOverlay,
//   ModalContent,
//   ModalHeader,
//   ModalBody,
//   ModalFooter,
//   Select,
// } from '@chakra-ui/react';
// import { useState, useEffect } from 'react';
// import { FaEdit } from 'react-icons/fa';
// import { MdDelete } from 'react-icons/md';
// import { PiWarningCircleBold } from 'react-icons/pi';
// import { IoSearchOutline, IoAddOutline } from 'react-icons/io5'; // Replaced IoMdAdd with IoAddOutline
// import { Formik, ErrorMessage } from 'formik';
// import * as Yup from 'yup';
// import { Form } from 'react-bootstrap';
// import ReactPaginate from 'react-paginate';
// import { useDispatch, useSelector } from 'react-redux';
// import {
//   addSuperAdmin,
//   deleteSuperAdmin,
//   updateSuperAdmin,
//   getAllSuperAdmins,
// } from '../../../redux/actions/SuperAdmin.action';

// const SuperAdminList = () => {
//   const dispatch = useDispatch();
//   const superAdmins = useSelector((state) => state.superAdmin);
//   const [show, setShow] = useState(false);
//   const [updateModal, setUpdateModal] = useState(false);
//   const [deleteModal, setDeleteModal] = useState(false);
//   const [selectedSuperAdmin, setSelectedSuperAdmin] = useState(null);
//   const [searchQuery, setSearchQuery] = useState('');
//   const [selectedAdmins, setSelectedAdmins] = useState([]);
//   const [currentPage, setCurrentPage] = useState(0);
//   const [entries, setEntries] = useState(10);

//   const totalCount = superAdmins?.getAllSuperAdmins?.data?.totalCount || 0;
//   const admins = superAdmins?.getAllSuperAdmins?.data?.data || [];

//   useEffect(() => {
//     dispatch(getAllSuperAdmins({ page: currentPage + 1, limit: entries, search: searchQuery }));
//   }, [dispatch, currentPage, entries, searchQuery]);

//   const handleAddModalClose = () => setShow(false);
//   const handleAddModalOpen = () => setShow(true);

//   const handleUpdateModalClose = () => {
//     setUpdateModal(false);
//     setSelectedSuperAdmin(null);
//   };

//   const handleUpdateModalOpen = (superAdmin) => {
//     setSelectedSuperAdmin(superAdmin);
//     setUpdateModal(true);
//   };

//   const handleDeleteModalClose = () => {
//     setDeleteModal(false);
//     setSelectedSuperAdmin(null);
//   };

//   const handleDeleteModalOpen = (superAdmin) => {
//     setSelectedSuperAdmin(superAdmin);
//     setDeleteModal(true);
//   };

//   const handleSelectAdmin = (id) => {
//     setSelectedAdmins((prev) =>
//       prev.includes(id) ? prev.filter((adminId) => adminId !== id) : [...prev, id]
//     );
//   };

//   const handleSelectAll = (e) => {
//     if (e.target.checked) {
//       setSelectedAdmins(admins.map((admin) => admin._id));
//     } else {
//       setSelectedAdmins([]);
//     }
//   };

//   const handleSearch = (e) => {
//     setSearchQuery(e.target.value);
//     setCurrentPage(0);
//   };

//   const handlePageChange = ({ selected }) => {
//     setCurrentPage(selected);
//   };

//   const handleEntriesChange = (e) => {
//     setEntries(Number(e.target.value));
//     setCurrentPage(0);
//   };

//   const initialValues = {
//     name: '',
//     email: '',
//     phoneNumber: '',
//     password: '',
//   };

//   const validationSchema = Yup.object().shape({
//     name: Yup.string().required('Name is required'),
//     email: Yup.string().email('Invalid email').required('Email is required'),
//     phoneNumber: Yup.string().required('Phone number is required'),
//     password: Yup.string().required('Password is required'),
//   });

//   const handleSubmit = (values, { resetForm }) => {
//     dispatch(addSuperAdmin(values)).then(() => {
//       resetForm();
//       handleAddModalClose();
//       dispatch(getAllSuperAdmins({ page: currentPage + 1, limit: entries, search: searchQuery }));
//     });
//   };

//   const handleUpdate = (values) => {
//     if (selectedSuperAdmin) {
//       dispatch(updateSuperAdmin(selectedSuperAdmin._id, values)).then(() => {
//         handleUpdateModalClose();
//         dispatch(getAllSuperAdmins({ page: currentPage + 1, limit: entries, search: searchQuery }));
//       });
//     }
//   };

//   const handleDelete = () => {
//     if (selectedSuperAdmin) {
//       dispatch(deleteSuperAdmin(selectedSuperAdmin._id)).then(() => {
//         handleDeleteModalClose();
//         dispatch(getAllSuperAdmins({ page: currentPage + 1, limit: entries, search: searchQuery }));
//       });
//     }
//   };

//   const renderFormFields = ({ handleSubmit, setFieldValue, values, handleClose }) => (
//     <Form onSubmit={handleSubmit}>
//       <ModalBody>
//         <div className="row">
//           <div className="col-12">
//             <Form.Group className="mb-3">
//               <Form.Label>Name</Form.Label>
//               <Form.Control
//                 type="text"
//                 name="name"
//                 value={values.name}
//                 onChange={(e) => setFieldValue('name', e.target.value)}
//                 placeholder="Enter name"
//                 className="shadow-none focus:!border-theme-dark"
//               />
//               <ErrorMessage name="name" component="div" className="text-danger" />
//             </Form.Group>
//           </div>
//           <div className="col-12">
//             <Form.Group className="mb-3">
//               <Form.Label>Email</Form.Label>
//               <Form.Control
//                 type="email"
//                 name="email"
//                 value={values.email}
//                 onChange={(e) => setFieldValue('email', e.target.value)}
//                 placeholder="Enter email"
//                 className="shadow-none focus:!border-theme-dark"
//               />
//               <ErrorMessage name="email" component="div" className="text-danger" />
//             </Form.Group>
//           </div>
//           <div className="col-12">
//             <Form.Group className="mb-3">
//               <Form.Label>Phone Number</Form.Label>
//               <Form.Control
//                 type="text"
//                 name="phoneNumber"
//                 value={values.phoneNumber}
//                 onChange={(e) => setFieldValue('phoneNumber', e.target.value)}
//                 placeholder="Enter phone number"
//                 className="shadow-none focus:!border-theme-dark"
//               />
//               <ErrorMessage name="phoneNumber" component="div" className="text-danger" />
//             </Form.Group>
//           </div>
//           <div className="col-12">
//             <Form.Group className="mb-3">
//               <Form.Label>Password</Form.Label>
//               <Form.Control
//                 type="text"
//                 name="password"
//                 value={values.password}
//                 onChange={(e) => setFieldValue('password', e.target.value)}
//                 placeholder="Enter password"
//                 className="shadow-none focus:!border-theme-dark"
//               />
//               <ErrorMessage name="password" component="div" className="text-danger" />
//             </Form.Group>
//           </div>
//         </div>
//       </ModalBody>
//       <ModalFooter>
//         <Button
//           variant="secondary"
//           onClick={handleClose}
//           className="px-4 bg-transparent border-[1px] text-black border-green-color"
//         >
//           Close
//         </Button>
//         <Button type="submit" className="!bg-theme-dark border-0 px-4">
//           {selectedSuperAdmin ? 'Update' : 'Add'}
//         </Button>
//       </ModalFooter>
//     </Form>
//   );

//   return (
//     <Box p={6} bg="gray.50" minH="100vh" mt="100px">
//       <Flex mb="4" direction={{ base: 'column', md: 'row' }} gap="4" justify="space-between">
//         <Text fontSize="2xl" fontWeight="bold">
//           Super Admins List
//           <Text as="span" fontWeight="bold" mx="2">
//             {totalCount}
//           </Text>
//           Total
//         </Text>
//         <Flex gap="3" flexWrap="wrap">
//           <Input
//             w={{ base: '100%', sm: '200px' }}
//             placeholder="Search"
//             value={searchQuery}
//             onChange={handleSearch}
//             leftIcon={<IoSearchOutline />}
//           />
//           <Button
//             onClick={handleAddModalOpen}
//             bg="#03367f"
//             color="white"
//             _hover={{ bg: 'blue.600' }}
//             leftIcon={<IoAddOutline />}
//           >
//             Add Super Admin
//           </Button>
//         </Flex>
//       </Flex>

//       <Flex mb="4" justify="space-between" align="center">
//         <Text>
//           Showing {currentPage * entries + 1} to{' '}
//           {currentPage * entries + admins.length} of {totalCount} entries
//         </Text>
//         <Flex align="center" gap="2">
//           <Text>Entries per page:</Text>
//           <Select
//             w={{ base: '100px' }}
//             value={entries}
//             onChange={handleEntriesChange}
//           >
//             {[10, 20, 50, 100].map((n) => (
//               <option key={n} value={n}>
//                 {n}
//               </option>
//             ))}
//           </Select>
//         </Flex>
//       </Flex>

//       <TableContainer bg="white" p="4" borderRadius="md" boxShadow="sm">
//         <Table size="sm">
//           <Thead bg="#03367f">
//             <Tr>
//               {/* <Th w="50px" textAlign="center" py="2" color="white">
//                 <Checkbox
//                   isChecked={selectedAdmins.length === admins.length && admins.length > 0}
//                   isIndeterminate={
//                     selectedAdmins.length > 0 && selectedAdmins.length < admins.length
//                   }
//                   onChange={handleSelectAll}
//                 />
//               </Th> */}
//               <Th fontSize="md" color="white" minW="150px">
//                 Name
//               </Th>
//               <Th fontSize="md" color="white" minW="200px">
//                 Email
//               </Th>
//               <Th fontSize="md" color="white" minW="120px">
//                 Phone
//               </Th>
//               <Th fontSize="md" color="white" minW="120px">
//                 Action
//               </Th>
//             </Tr>
//           </Thead>
//           <Tbody>
//             {admins && admins.length > 0 ? (
//               admins
//                 .filter((admin) =>
//                   searchQuery
//                     ? admin.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
//                       admin.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
//                       admin.phoneNumber.toLowerCase().includes(searchQuery.toLowerCase())
//                     : true
//                 )
//                 .map((admin) => (
//                   <Tr key={admin._id} _hover={{ bgColor: '#edf2f7' }}>
//                     {/* <Td textAlign="center">
//                       <Checkbox
//                         isChecked={selectedAdmins.includes(admin._id)}
//                         onChange={() => handleSelectAdmin(admin._id)}
//                       />
//                     </Td> */}
//                     <Td>{admin.name}</Td>
//                     <Td>{admin.email}</Td>
//                     <Td>{admin.phoneNumber}</Td>
//                     <Td>
//                       <Flex gap="2">
//                         <Tooltip label="Update Super Admin" placement="top">
//                           <IconButton
//                             icon={<FaEdit fontSize="lg" color="orange.400" />}
//                             size="sm"
//                             variant="ghost"
//                             aria-label="Update Super Admin"
//                             onClick={() => handleUpdateModalOpen(admin)}
//                           />
//                         </Tooltip>
//                         <Tooltip label="Delete Super Admin" placement="top">
//                           <IconButton
//                             icon={<MdDelete fontSize="lg" color="red.500" />}
//                             size="sm"
//                             variant="ghost"
//                             aria-label="Delete Super Admin"
//                             onClick={() => handleDeleteModalOpen(admin)}
//                           />
//                         </Tooltip>
//                       </Flex>
//                     </Td>
//                   </Tr>
//                 ))
//             ) : (
//               <Tr>
//                 <Td colSpan={5} textAlign="center">
//                   No Super Admins Found
//                 </Td>
//               </Tr>
//             )}
//           </Tbody>
//         </Table>
//       </TableContainer>

//       <ReactPaginate
//         breakLabel="..."
//         nextLabel="next >"
//         onPageChange={handlePageChange}
//         pageRangeDisplayed={5}
//         pageCount={Math.ceil(totalCount / entries)}
//         previousLabel="< previous"
//         containerClassName="pagination"
//         activeClassName="active"
//       />

//       {/* Add Modal */}
//       <Modal isOpen={show} onClose={handleAddModalClose}>
//         <ModalOverlay />
//         <ModalContent>
//           <ModalHeader>Add Super Admin</ModalHeader>
//           <Formik
//             initialValues={initialValues}
//             validationSchema={validationSchema}
//             onSubmit={handleSubmit}
//           >
//             {(formikProps) =>
//               renderFormFields({
//                 ...formikProps,
//                 handleClose: handleAddModalClose,
//               })
//             }
//           </Formik>
//         </ModalContent>
//       </Modal>

//       {/* Update Modal */}
//       <Modal isOpen={updateModal} onClose={handleUpdateModalClose}>
//         <ModalOverlay />
//         <ModalContent>
//           <ModalHeader>Update Super Admin</ModalHeader>
//           <Formik
//             initialValues={{
//               name: selectedSuperAdmin?.name || '',
//               email: selectedSuperAdmin?.email || '',
//               phoneNumber: selectedSuperAdmin?.phoneNumber || '',
//               password: selectedSuperAdmin?.plainPassword || '',
//             }}
//             validationSchema={validationSchema}
//             onSubmit={handleUpdate}
//             enableReinitialize
//           >
//             {(formikProps) =>
//               renderFormFields({
//                 ...formikProps,
//                 handleClose: handleUpdateModalClose,
//               })
//             }
//           </Formik>
//         </ModalContent>
//       </Modal>

//       {/* Delete Modal */}
//       <Modal isOpen={deleteModal} onClose={handleDeleteModalClose}>
//         <ModalOverlay />
//         <ModalContent>
//           <ModalBody p={5} textAlign="center">
//             <PiWarningCircleBold className="text-7xl w-100 text-danger mx-auto" />
//             <Text fontSize="xl" fontWeight="bold" mt={4}>
//               Are You Sure?
//             </Text>
//             <Text fontSize="md">
//               Do you really want to delete this super admin?
//             </Text>
//             <Flex justifyContent="center" gap={3} mt={4}>
//               <Button
//                 variant="secondary"
//                 onClick={handleDeleteModalClose}
//                 className="px-4 bg-transparent border-[1px] text-black border-green-color"
//               >
//                 Cancel
//               </Button>
//               <Button
//                 variant="danger"
//                 onClick={handleDelete}
//                 className="px-4"
//               >
//                 Delete
//               </Button>
//             </Flex>
//           </ModalBody>
//         </ModalContent>
//       </Modal>
//     </Box>
//   );
// };

// export default SuperAdminList;
