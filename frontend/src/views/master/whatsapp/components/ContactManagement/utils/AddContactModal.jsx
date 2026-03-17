import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { addContact } from '../../../../../../redux/actions/contact.action';
import { Modal, Button, Form } from 'react-bootstrap';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../../../../../../assets/css/App.css';
import PhoneInput from 'react-phone-input-2';
import { useSelector } from 'react-redux';
// import { addContactToGroup } from '../../../../../../redux/actions/group.action';

const AddContactModal = ({ show, onHide, params }) => {
  const [selectedGroupId, setSelectedGroupId] = useState('');
  const groups = useSelector((state) => state.group?.getAllGroupDropdown?.data || []);


  const dispatch = useDispatch();

  const [formData, setFormData] = useState({
    fname: '',
    lname: '',
    email: '',
    phoneNumber: '',
    groupId: "",
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePhoneChange = (value) => {
    setFormData((prev) => ({ ...prev, phoneNumber: value }));
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.fname.trim()) {
      newErrors.fname = 'First name is required';
    }

    if (!formData.lname.trim()) {
      newErrors.lname = 'Last name is required';
    }

    if (
      formData.email.trim() &&
      !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(formData.email)
    ) {
      newErrors.email = 'Invalid email address';
    }

    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = 'Phone number is required';
    } else if (!/^\d+$/.test(formData.phoneNumber)) {
      newErrors.phoneNumber = 'Phone number must be digits only';
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      const res = await dispatch(
        addContact({ ...formData, groupId: selectedGroupId }, params)
      );

      const contactId = res?.payload?.data?._id;
      // console.log("Contact added:", contactId);

      // toast.success('Contact added successfully!');
      setFormData({ fname: '', lname: '', email: '', phoneNumber: '' });
      setSelectedGroupId('');
      setErrors({});
      onHide();
    } catch (error) {
      // toast.error('Something went wrong!');
      console.log("error",error);
      
    }
  };


  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title>Add Contact</Modal.Title>
      </Modal.Header>

      <Form noValidate onSubmit={handleSubmit}>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>first Name</Form.Label>
            <Form.Control
              type="text"
              name="fname"
              placeholder="Enter first name"
              value={formData.fname}
              onChange={handleChange}
              isInvalid={!!errors.fname}
            />
            <Form.Control.Feedback type="invalid">
              {errors.name}
            </Form.Control.Feedback>
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>last Name</Form.Label>
            <Form.Control
              type="text"
              name="lname"
              placeholder="Enter Last name"
              value={formData.lname}
              onChange={handleChange}
              isInvalid={!!errors.lname}
            />
            <Form.Control.Feedback type="invalid">
              {errors.lname}
            </Form.Control.Feedback>
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>
              {' '}
              Email <span className="text-muted">(optional)</span>
            </Form.Label>
            <Form.Control
              type="email"
              name="email"
              placeholder="Enter email"
              value={formData.email}
              onChange={handleChange}
              isInvalid={!!errors.email}
            />
            <Form.Control.Feedback type="invalid">
              {errors.email}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group>
            <Form.Label>Phone Number</Form.Label>
            <PhoneInput
              country={'in'}
              value={formData.phoneNumber}
              onChange={handlePhoneChange}
              inputProps={{
                name: 'phoneNumber',
                required: true,
              }}
            />
            {errors.phoneNumber && (
              <div className="invalid-feedback d-block">
                {errors.phoneNumber}
              </div>
            )}
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>
              Group <span className="text-muted">(optional)</span>
            </Form.Label>
            <Form.Select
              value={selectedGroupId}
              onChange={(e) => setSelectedGroupId(e.target.value)}
            >
              <option value="">Select Group (Optional)</option>
              {groups.map((group) => (
                <option key={group._id} value={group._id}>
                  {group.name}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={onHide}>
            Cancel
          </Button>
          <Button variant="primary" type="submit">
            Add Contact
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default AddContactModal;
