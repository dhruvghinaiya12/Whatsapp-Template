import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { updateContact } from "../../../../../../redux/actions/contact.action";
import { Modal, Button, Form } from "react-bootstrap";
import { toast } from "react-toastify";
import PhoneInput from "react-phone-input-2";
import 'react-phone-input-2/lib/bootstrap.css';
import '../../../../../../assets/css/App.css';


const UpdateContactModal = ({ show, onHide, contact, params,setSelectedContacts }) => {
  const dispatch = useDispatch();

  const [fname, setFname] = useState("");
  const [lname, setLname] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (contact) {
      setFname(contact.fname || "");
      setLname(contact.lname || "");
      setPhoneNumber(contact.phoneNumber || "");
      setEmail(contact.email || "");
    }
  }, [contact]);
  const validate = () => {
    const newErrors = {};
    if (!fname.trim()) newErrors.fname = "First name is required";
    if (!lname.trim()) newErrors.lname = "Last name is required";
    if (!phoneNumber) {
      newErrors.phoneNumber = "Phone number is required";
    } else if (!/^\+?\d+$/.test(phoneNumber)) {
      newErrors.phoneNumber = "Phone number must be digits only";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      await dispatch(updateContact(contact._id, {
        fname,
        lname,
        email,
        phoneNumber
      }, params));
      onHide();
      if (typeof setSelectedContacts === 'function') {
        setSelectedContacts((prev) => prev.filter(id => id !== contact._id));
      }
    
    } catch (error) {
      console.log("error",error);
      
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title>Update Contact</Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>First Name</Form.Label>
            <Form.Control
              type="text"
              placeholder="Enter first name"
              value={fname}
              onChange={(e) => setFname(e.target.value)}
              isInvalid={!!errors.fname}
            />
            <Form.Control.Feedback type="invalid">
              {errors.fname}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Last Name</Form.Label>
            <Form.Control
              type="text"
              placeholder="Enter last name"
              value={lname}
              onChange={(e) => setLname(e.target.value)}
              isInvalid={!!errors.lname}
            />
            <Form.Control.Feedback type="invalid">
              {errors.lname}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Email</Form.Label>
            <Form.Control
              type="email"
              placeholder="Enter Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              isInvalid={!!errors.email}
            />
            <Form.Control.Feedback type="invalid">
              {errors.name}
            </Form.Control.Feedback>
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Phone Number</Form.Label>
            <PhoneInput
              country={"in"}
              value={phoneNumber}
              onChange={(value) => setPhoneNumber(value)}
              inputStyle={{
                width: "100%",
                borderColor: errors.phoneNumber ? "red" : "#ced4da"
              }}
              containerStyle={{ marginBottom: errors.phoneNumber ? "0.25rem" : "1rem" }}
            />
            {errors.phoneNumber && (
              <div className="text-danger" style={{ fontSize: "0.875rem" }}>
                {errors.phoneNumber}
              </div>
            )}
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={onHide}>
            Cancel
          </Button>
          <Button variant="primary" type="submit">
            Update
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default UpdateContactModal;
