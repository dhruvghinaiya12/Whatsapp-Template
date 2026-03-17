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
// Custom components
import * as React from 'react';
import { IoMdAdd } from 'react-icons/io';
import { useDispatch, useSelector } from 'react-redux';
import { Button, Form } from 'react-bootstrap';
import Modal from 'react-bootstrap/Modal';
import ReactPaginate from 'react-paginate';
import { IoSearchOutline } from 'react-icons/io5';
import {
  addBranch,
  deleteBranch,
  getBranch,
  searchBranch,
  updateBranch,
} from '../../../redux/actions/Master.action';
import { Formik, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';

export default function CreateTable() {
  const [show, setShow] = useState(false);
  const [updateModal, setUpdateModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [branchId, setBranchId] = useState();
  const [mainPage, setMainPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchDefault, setSearchDefault] = useState({
    page: '',
    search: '',
  });

  const toggle = () => {
    setShow(!show);
  };
  const updateToggle = () => {
    setUpdateModal(!updateModal);
  };
  const deleteToggle = () => {
    setDeleteModal(!deleteModal);
  };

  const dispatch = useDispatch();
  const getProblems = useSelector((state) => state.master);

  const initialValues = {
    branchName: '',
    branchLocation: ''
  }

  const validationSchema = Yup.object().shape({
    branchName: Yup.string().required('Branch Name is required'),
    branchLocation: Yup.string().required('Branch Location is required'),
  });

  const [formData, setFormData] = useState({
    branchName: '',
    branchLocation: ''
  });

  const limits = {
    page: mainPage,
    limit: rowsPerPage,
  };

  const handleFile = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleBranchDetail = (values, { resetForm }) => {
    dispatch(addBranch(values, limits)).then(() => {
      toggle();
      resetForm();
    });
  };

  const handleUpadteProblam = (values) => {
    const payload = {
      branchId: branchId,
      branchName: values.branchName,
      branchLocation: values.branchLocation
    };
    dispatch(updateBranch(payload, limits)).then(() => {
      setUpdateModal(false);
    });
  };

  const handleDeleteProblam = () => {
    dispatch(deleteBranch(branchId, limits)).then(() => {
      deleteToggle();
      setMainPage(1);
    });
  };

  const handleSearch = (e) => {
    const newSearchQuery = e.target.value;
    setSearchQuery(newSearchQuery);
    const newSearchParams = {
      ...searchDefault,
      search: newSearchQuery || '',
      page: mainPage,
      limit: rowsPerPage
    };
    setSearchDefault(newSearchParams);
    const queryParams = new URLSearchParams(newSearchParams).toString();
    dispatch(searchBranch(queryParams, newSearchParams.page));
  };

  // const ChangeMainPage = (selected) => {
  //   setMainPage(parseInt(selected.selected) + 1);
  // };

  const ChangeMainPage = (selected) => {
    setMainPage(parseInt(selected.selected) + 1);
    const updatedSearchParams = {
      ...searchDefault,
      search: searchQuery,
      page: parseInt(selected.selected) + 1,
      limit: rowsPerPage
    };
    setSearchDefault(updatedSearchParams);
    const queryParams = new URLSearchParams(updatedSearchParams).toString();
    dispatch(searchBranch(queryParams, updatedSearchParams.page));
  };

  const handleRowsPerPageChange = (e) => {
    const newRowsPerPage = parseInt(e.target.value, 10);
    setRowsPerPage(newRowsPerPage);
    setMainPage(1);
  };

  const postPerPage = rowsPerPage;
  const PageCount = Math.ceil(
    getProblems?.searchBranch?.data?.totalCount / postPerPage,
  );

  useEffect(() => {
    // if (searchQuery) {
      const updatedSearchParams = { ...searchDefault, search: searchQuery, page: mainPage,  limit: rowsPerPage };
      const queryParams = new URLSearchParams(updatedSearchParams).toString();
      dispatch(searchBranch(queryParams, updatedSearchParams.page));
    // } else {
      // dispatch(getBranch(limits));
    // }
  }, [mainPage, rowsPerPage, searchQuery]);

  return (
    <>
      <div className="mt-[100px] d-flex justify-content-end">
        <div className="d-flex items-center gap-3">
          <div className="bg-white shadow-shadows py-[8px] px-[20px] rounded-full flex items-center gap-2">
            <IoSearchOutline />
            <input
              type="text"
              name="search"
              value={searchQuery}
              onChange={handleSearch}
              className="w-full outline-none"
              placeholder="Search..."
            />
          </div>
          <Button
            onClick={toggle}
            className="!bg-theme-dark fw-bold d-flex align-item-center border-0"
          >
            <IoMdAdd className="mt-1 gap-1" />
            Add Branch
          </Button>
        </div>
      </div>
      <div className="mt-[50px] mb-4">
        <div className='mb-3 flex items-center justify-between mt-5'>
          <h3 className='fw-bold'>Branch List</h3>
          <div>
            Rows per page:
            <select
              value={rowsPerPage}
              onChange={handleRowsPerPageChange}
              className="ms-2 border rounded-md focus:outline-none"
            >
              <option value={10}>10</option>
              <option value={30}>30</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
              <option value={500}>500</option>
            </select>
          </div>
        </div>
        <TableContainer bg="white" p="4" borderRadius="md" boxShadow="sm">
  <Table size="sm">
    <Thead bg="#03367f">
      <Tr>
        <Th fontSize="md" color="white" minW="150px">
          Branch Name
        </Th>
        <Th fontSize="md" color="white" minW="150px">
          Location
        </Th>
        <Th fontSize="md" color="white" minW="150px">
          Created By
        </Th>
        <Th fontSize="md" color="white" textAlign="center" minW="120px">
          Action
        </Th>
      </Tr>
    </Thead>
    <Tbody>
      {getProblems?.searchBranch?.data?.branches?.length > 0 ? (
        getProblems.searchBranch.data.branches.map((res) => (
          <Tr key={res._id} _hover={{ bgColor: '#edf2f7' }}>
            <Td>{res.branchName}</Td>
            <Td>{res.branchLocation}</Td>
            <Td>{res?.branch_created_by?.name || '-'}</Td>
            <Td textAlign="center">
              <Flex gap="2" justify="center">
                <Tooltip label="Update Branch" placement="top">
                  <IconButton
                    icon={<FaEdit fontSize="lg" color="green" />}
                    size="sm"
                    variant="ghost"
                    aria-label="Update Branch"
                    onClick={() => {
                      updateToggle();
                      setFormData(res);
                      setBranchId(res._id);
                    }}
                  />
                </Tooltip>
                <Tooltip label="Delete Branch" placement="top">
                  <IconButton
                    icon={<MdDelete fontSize="lg" color="red" />}
                    size="sm"
                    variant="ghost"
                    aria-label="Delete Branch"
                    onClick={() => {
                      deleteToggle();
                      setBranchId(res._id);
                    }}
                  />
                </Tooltip>
              </Flex>
            </Td>
          </Tr>
        ))
      ) : (
        <Tr>
          <Td colSpan={4} textAlign="center">
            Branch Not Found
          </Td>
        </Tr>
      )}
    </Tbody>
  </Table>
</TableContainer>
      </div>

      <ReactPaginate
        breakLabel="..."
        nextLabel="next >"
        onPageChange={ChangeMainPage}
        pageRangeDisplayed={5}
        pageCount={PageCount}
        previousLabel="< previous"
        renderOnZeroPageCount={null}
        className="pagination"
      />

      {/* add problem */}

      <Modal show={show} onHide={toggle}>
        <Modal.Header closeButton>
          <Modal.Title>Add Branch</Modal.Title>
        </Modal.Header>
        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleBranchDetail}
        >
          {({ handleSubmit, setFieldValue, values }) => (
            <Form onSubmit={handleSubmit}>
              <Modal.Body>
                <div className="row">
                  <div className="col-12">
                    <Form.Group className="mb-3">
                      <Form.Label>Branch Name</Form.Label>
                      <Form.Control
                        type="text"
                        name="branchName"
                        as={Form.Control}
                        onChange={(e) =>
                          setFieldValue('branchName', e.target.value)}
                        value={values.branchName}
                        placeholder="Enter Branch Name"
                        className="shadow-none focus:!border-theme-dark"
                      />
                      <ErrorMessage
                        name="branchName"
                        component="div"
                        className="text-danger"
                      />
                    </Form.Group>
                  </div>
                  <div className="col-12">
                    <Form.Group className="mb-3">
                      <Form.Label>Location</Form.Label>
                      <Form.Control
                        type="text"
                        name="branchLocation"
                        as={Form.Control}
                        onChange={(e) =>
                          setFieldValue('branchLocation', e.target.value)}
                        value={values.branchLocation}
                        placeholder="Enter Location"
                        className="shadow-none focus:!border-theme-dark"
                      />
                      <ErrorMessage
                        name="branchLocation"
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
                  onClick={toggle}
                  className="px-4 bg-transparent border-[1px] text-black border-green-color"
                >
                  Close
                </Button>
                <Button
                  type="submit"
                  className="!bg-theme-dark border-0 px-4"
                // onClick={}
                >
                  Add
                </Button>
              </Modal.Footer>
            </Form>
          )}
        </Formik>
      </Modal>

      {/* update problem */}

      <Modal show={updateModal} onHide={updateToggle}>
        <Modal.Header closeButton>
          <Modal.Title>Update Branch</Modal.Title>
        </Modal.Header>
        <Formik
          enableReinitialize={true}
          initialValues={formData}
          validationSchema={validationSchema}
          onSubmit={handleUpadteProblam}
        >
          {({ handleSubmit, setFieldValue, values }) => (
            <Form onSubmit={handleSubmit}>
              <Modal.Body>
                <div className="row">
                  <div className="col-12">
                    <Form.Group className="mb-3">
                      <Form.Label>Branch Name</Form.Label>
                      <Form.Control
                        type="text"
                        name="branchName"
                        as={Form.Control}
                        onChange={(e) =>
                          setFieldValue('branchName', e.target.value)}
                        value={values.branchName}
                        placeholder="Enter Branch Name"
                        className="shadow-none focus:!border-theme-dark"
                      />
                      <ErrorMessage
                        name="branchName"
                        component="div"
                        className="text-danger"
                      />
                    </Form.Group>
                  </div>
                  <div className="col-12">
                    <Form.Group className="mb-3">
                      <Form.Label>Location</Form.Label>
                      <Form.Control
                        type="text"
                        name="branchLocation"
                        as={Form.Control}
                        onChange={(e) =>
                          setFieldValue('branchLocation', e.target.value)}
                        value={values.branchLocation}
                        placeholder="Enter Location"
                        className="shadow-none focus:!border-theme-dark"
                      />
                      <ErrorMessage
                        name="branchLocation"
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
                  onClick={updateToggle}
                  className="px-4 bg-transparent border-[1px] text-black border-green-color"
                >
                  Close
                </Button>
                <Button
                  type="submit"
                  className="!bg-theme-dark border-0 px-4"
                // onClick={handleUpadteProblam}
                >
                  Update
                </Button>
              </Modal.Footer>
            </Form>
          )}
        </Formik>
      </Modal>

      {/* delete problem */}

      <Modal show={deleteModal} onHide={deleteToggle}>
        <Modal.Body className='p-5'>
          <div>
            <PiWarningCircleBold className='text-7xl w-100 text-danger' />
          </div>
          <div className='text-center mt-4'>
            <h3>Are You Sure ?</h3>
            <p className='text-md'>Do you really want to delete these records?</p>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={deleteToggle}
            className="px-4 bg-transparent border-[1px] text-black border-green-color"
          >
            No
          </Button>
          <Button
            type="submit"
            className="bg-danger border-0 px-4"
            onClick={handleDeleteProblam}
          >
            Yes
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}
