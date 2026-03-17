// import {
//   Box,
//   Flex,
//   Text,
//   Avatar,
//   Switch,
//   IconButton,
//   Input,
//   Button,
//   Spinner,
//   Badge,
// } from '@chakra-ui/react';
// import { RepeatIcon, ChatIcon } from '@chakra-ui/icons';
// import React, { useEffect, useRef, useState } from 'react';
// import { useDispatch, useSelector } from 'react-redux';
// import { useLocation } from 'react-router-dom';
// import { Check, CheckCheck, XCircle } from 'lucide-react'; // or any other icon library of your choice

// import { chatContacts } from '../../../../../redux/actions/contact.action';
// import {
//   sendMessage,
//   getHistory,
//   appendMessage,
// } from '../../../../../redux/actions/Chat.action';
// import { toast } from 'react-toastify';
// import socket from '../../../../../socket';
// import dayjs from 'dayjs';
// import localizedFormat from 'dayjs/plugin/localizedFormat';
// dayjs.extend(localizedFormat);

// let lastMessageDate = null;
// export default function ChatUI() {
//   const messagesEndRef = useRef(null);
//   const dispatch = useDispatch();
//   const { state } = useLocation();
//   const contacts = useSelector((state) => state.contact || {});
//   const chatState = useSelector((state) => state.chat || {});
//   console.log('chatState', chatState);
//   const [selectedContact, setSelectedContact] = useState(null);
//   const [messageInput, setMessageInput] = useState('');
//   const [isLoadingMessages, setIsLoadingMessages] = useState(false);
//   const adminId = localStorage.getItem('id');
//   // Filter contacts if group is selected from GroupList
//   const groupContactIds = state?.groupContactIds || [];
//   const filteredContacts = groupContactIds.length
//     ? contacts.chatContact?.data?.filter((contact) =>
//         groupContactIds.includes(contact._id),
//       ) || []
//     : contacts.chatContact?.data || [];

//   useEffect(() => {
//     if (adminId) {
//       socket.emit('join', adminId); // Join the admin room
//     }
//   }, [adminId]);

//   useEffect(() => {
//     const handleNewMessage = (msg) => {
//       console.log('📩 New message received:', msg);

//       // If it's for the currently selected contact
//       if (
//         (msg.from === selectedContact?.phoneNumber &&
//           msg.direction === 'inbound') ||
//         (msg.to === selectedContact?.phoneNumber && msg.direction === 'outbound')
//       ) {
//         const newMsg = {
//           id: msg._id || Math.random().toString(),
//           text: msg.text,
//           timestamp: msg.timestamp,
//           isSent: msg.direction === 'outbound',
//           direction: msg.direction,
//           status: msg.status || 'RECEIVED',
//           type: msg.type,
//           from: msg.from,
//         };
//         console.log('newMsg', newMsg);
//         // Update messages in Redux (if needed) or locally
//         dispatch(appendMessage(newMsg));
//       }
//     };
//     // Handle message status updates
//     const handleStatusUpdate = ({ messageId, status, timestamp }) => {
//       console.log('📬 Status update received:', {
//         messageId,
//         status,
//         timestamp,
//       });

//       if (selectedContact) {
//         dispatch({
//           type: 'UPDATE_MESSAGE_STATUS', // Define this in your reducer
//           payload: {
//             messageId,
//             status,
//             timestamp: new Date(timestamp),
//           },
//         });
//       }
//     };

//     socket.on('new-message', handleNewMessage);
//     socket.on('message:status_update', handleStatusUpdate);

//     return () => {
//       socket.off('new-message', handleNewMessage);
//       socket.off('message:status_update', handleStatusUpdate);
//     };
//   }, [selectedContact, dispatch]);

//   // Fetch contacts
//   useEffect(() => {
//     dispatch(chatContacts());
//   }, [dispatch]);

//   // Set first contact as default
//   useEffect(() => {
//     if (filteredContacts.length > 0 && !selectedContact) {
//       setSelectedContact(filteredContacts[0]);
//     }
//   }, [filteredContacts, selectedContact]);

//   // Fetch message history for selected contact
//   useEffect(() => {
//     if (selectedContact?.phoneNumber) {
//       setIsLoadingMessages(true);
//       dispatch(getHistory(selectedContact.phoneNumber)).finally(() => {
//         setIsLoadingMessages(false);
//       });
//     }
//   }, [selectedContact, dispatch]);

//   // Map chat history to messages
//   const messages =
//     chatState?.history?.messages?.map((msg) => ({
//       id: msg._id,
//       text: msg.text,
//       timestamp: new Date(msg.timestamp),
//       isSent: msg.direction === 'outbound',
//       status: msg.status,
//       type: msg.type,
//     })) || [];
//   // Scroll to bottom on message update
//   useEffect(() => {
//     messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
//   }, [messages]);

//   // Send text message
//   const handleSendMessage = async () => {
//     if (!selectedContact || !messageInput) {
//       toast.warn('Please select a contact and enter a message.');
//       return;
//     }

//     const payload = {
//       to: selectedContact.phoneNumber,
//       text: messageInput,
//     };

//     try {
//       await dispatch(sendMessage(payload));
//       setMessageInput('');
//       toast.success('Message sent successfully.');
//       dispatch(getHistory(selectedContact.phoneNumber));
//       dispatch(chatContacts());
//     } catch (error) {
//       toast.error('Failed to send message.');
//     }
//   };
//   function formatLastMessageTime(dateString) {
//     const date = new Date(dateString);
//     const now = new Date();

//     const isToday = date.toDateString() === now.toDateString();
//     const isYesterday =
//       date.toDateString() ===
//       new Date(now.setDate(now.getDate() - 1)).toDateString();

//     if (isToday) return 'Today';
//     if (isYesterday) return 'Yesterday';

//     return date.toLocaleDateString(); // fallback to date string like 7/30/2025
//   }
//   const isWithin24Hours = () => {
//     if (!selectedContact?.lastIncomingMessageTime) return false;

//     const lastIncoming = dayjs(selectedContact.lastIncomingMessageTime);
//     const now = dayjs();

//     return now.diff(lastIncoming, 'hour') <= 24;
//   };

//   return (
//     <>
//       {/* Uncomment and adjust height if you have a fixed header */}
//       <Box
//         h="calc(100vh - 120px)" // Adjust based on your header height
//         bg="gray.50"
//         p={{ base: 2, md: 4 }}
//         display="flex"
//         flexDirection="column"
//         boxShadow="md"
//         borderRadius="lg"
//         mt={16} // Offset to avoid overlap with sticky header
//       >
//         <Flex
//           bg="white"
//           flex="1"
//           borderRadius="md"
//           overflow="hidden"
//           boxShadow="sm"
//           direction={{ base: 'column', md: 'row' }}
//         >
//           {/* Left – Contact List */}
//           <Box
//             w={{ base: '100%', md: '35%' }}
//             borderRight={{ md: '1px solid #e2e8f0' }}
//             overflowY="auto"
//             bg="white"
//             maxHeight="100%" // Ensure it respects the container height
//           >
//             <Box
//               position="sticky"
//               top="0"
//               zIndex="10"
//               bg="blue.50"
//               px={4}
//               py={3}
//               borderBottom="1px solid #e2e8f0"
//             >
//               <Text fontWeight="bold" fontSize="lg" color="gray.800">
//                 Chats ({filteredContacts.length})
//               </Text>
//             </Box>
//             {!contacts?.chatContact?.data ? (
//               <Text p={4} color="gray.500" textAlign="center">
//                 <Spinner size="sm" mr={2} />
//                 Loading...
//               </Text>
//             ) : filteredContacts.length === 0 ? (
//               <Text p={4} color="gray.500" textAlign="center">
//                 No contacts found.
//               </Text>
//             ) : (
//               filteredContacts.map((contact) => (
//                 <Flex
//                   key={contact._id}
//                   p={3}
//                   align="center"
//                   bg={
//                     selectedContact?._id === contact._id ? 'blue.100' : 'white'
//                   }
//                   _hover={{ bg: 'gray.100' }}
//                   cursor="pointer"
//                   borderBottom="1px solid #f0f0f0"
//                   transition="background 0.2s"
//                   onClick={() => setSelectedContact(contact)}
//                 >
//                   <Avatar
//                     name={`${contact.fname || ''} ${contact.lname || ''}`}
//                     size="sm"
//                   />
//                   <Box ml={3} flex="1">
//                     <Text fontWeight="semibold" fontSize="md" color="gray.800">
//                       {contact.fname || ''} {contact.lname || ''}
//                     </Text>
//                     <Text fontSize="sm" color="gray.500">
//                       {contact.phoneNumber || 'N/A'}
//                     </Text>
//                   </Box>
//                   <Box ml="auto" textAlign="right">
//                     <Text fontSize="xs" color="gray.500">
//                       {formatLastMessageTime(contact?.lastMessageTime)}
//                     </Text>
//                   </Box>
//                 </Flex>
//               ))
//             )}
//           </Box>

//           {/* Right – Chat Section */}
//           <Box
//             w={{ base: '100%', md: '65%' }}
//             display="flex"
//             flexDirection="column"
//             bg="white"
//             maxHeight="100%" // Ensure it respects the container height
//           >
//             {/* Sticky Header */}
//             <Box
//               position="sticky"
//               top="0"
//               zIndex="10"
//               bg="blue.50"
//               px={4}
//               py={3}
//               borderBottom="1px solid #e2e8f0"
//             >
//               <Flex align="center">
//                 <Avatar
//                   name={
//                     selectedContact
//                       ? `${selectedContact.fname || ''} ${
//                           selectedContact.lname || ''
//                         }`
//                       : 'No Contact'
//                   }
//                   size="sm"
//                 />
//                 <Box ml={3}>
//                   <Text fontWeight="semibold" fontSize="md" color="gray.800">
//                     {selectedContact
//                       ? `${selectedContact.fname || ''} ${
//                           selectedContact.lname || ''
//                         }`
//                       : 'Select a Contact'}
//                   </Text>
//                   <Text fontSize="sm" color="gray.600">
//                     {selectedContact?.phoneNumber || 'N/A'}
//                   </Text>
//                 </Box>
//                 <Flex ml="auto" align="center" gap={3}>
//                   {/* <Text fontSize="sm" color="gray.600">
//                     Enable Notification
//                   </Text> */}
//                   {/* <Switch colorScheme="blue" /> */}
//                   <IconButton
//                     icon={<RepeatIcon />}
//                     size="sm"
//                     aria-label="Refresh"
//                     colorScheme="blue"
//                     variant="ghost"
//                     onClick={() =>
//                       selectedContact &&
//                       dispatch(getHistory(selectedContact.phoneNumber))
//                     }
//                   />
//                 </Flex>
//               </Flex>
//             </Box>

//             {/* Chat Messages */}
//             <Box flex="1" overflowY="auto" px={4} py={4} maxHeight="100%">
//               {selectedContact ? (
//                 isLoadingMessages ? (
//                   <Text p={4} color="gray.500" textAlign="center">
//                     <Spinner size="sm" mr={2} />
//                     Loading messages...
//                   </Text>
//                 ) : messages.length > 0 ? (
//                   messages.map((msg, index) => {
//                     const isOutbound =
//                       msg.direction === 'outbound' || msg.isSent === true;
//                     const msgDate = dayjs(msg.timestamp).format('DD MMM YYYY');
//                     const showDateHeader = msgDate !== lastMessageDate;
//                     lastMessageDate = msgDate;

//                     // Normalize status (safe)
//                     const status = (msg.status || '').toLowerCase();

//                     return (
//                       <React.Fragment key={msg._id || msg.id}>
//                         {showDateHeader && (
//                           <Text
//                             textAlign="center"
//                             fontSize="xs"
//                             color="gray.500"
//                             mb={2}
//                             mt={index === 0 ? 0 : 4}
//                           >
//                             {msgDate}
//                           </Text>
//                         )}

//                         <Box
//                           bg={isOutbound ? 'gray.200' : '#adf1fc'}
//                           px={4}
//                           py={2}
//                           borderRadius="lg"
//                           mb={3}
//                           maxW="50%"
//                           alignSelf={isOutbound ? 'flex-end' : 'flex-start'}
//                           boxShadow="sm"
//                           transition="transform 0.3s"
//                           marginLeft={isOutbound ? 'auto' : '0'}
//                         >
//                           <Text fontSize="sm" color="gray.800">
//                             {msg.text}
//                           </Text>

//                           <Flex
//                             align="center"
//                             mt={1}
//                             gap={2}
//                             justify="flex-end"
//                           >
//                             <Text fontSize="xs" color="gray.500">
//                               {dayjs(msg.timestamp).format('hh:mm A')}
//                             </Text>

//                             {/* ONLY show status icons for outbound messages */}
//                             {isOutbound && (
//                               <>
//                                 {status === 'failed' && (
//                                   <XCircle
//                                     size={16}
//                                     color="red"
//                                     title="Failed"
//                                   />
//                                 )}
//                                 {status === 'sent' && (
//                                   <Check size={16} color="gray" title="Sent" />
//                                 )}
//                                 {status === 'delivered' && (
//                                   <CheckCheck
//                                     size={16}
//                                     color="gray"
//                                     title="Delivered"
//                                   />
//                                 )}
//                                 {status === 'read' && (
//                                   <CheckCheck
//                                     size={16}
//                                     color="#34B7F1"
//                                     title="Read"
//                                   />
//                                 )}
//                               </>
//                             )}
//                           </Flex>
//                         </Box>
//                       </React.Fragment>
//                     );
//                   })
//                 ) : (
//                   <Text color="gray.500" textAlign="center" py={4}>
//                     No messages found.
//                   </Text>
//                 )
//               ) : (
//                 <Text color="gray.500" textAlign="center" py={4}>
//                   Select a contact to view messages.
//                 </Text>
//               )}
//               <div ref={messagesEndRef} />
//             </Box>

//             {/* Footer */}
//             <Box
//               p={4}
//               borderTop="1px solid #e2e8f0"
//               bg="white"
//               position="sticky"
//               bottom="0"
//             >
//               {selectedContact && isWithin24Hours() ? (
//                 <Flex align="center" gap={2} mb={2}>
//                   <Input
//                     placeholder="Type a message..."
//                     size="md"
//                     borderRadius="md"
//                     bg="gray.50"
//                     _focus={{ borderColor: 'blue.500', bg: 'white' }}
//                     value={messageInput}
//                     onChange={(e) => setMessageInput(e.target.value)}
//                   />
//                   <Button
//                     colorScheme="blue"
//                     size="md"
//                     leftIcon={<ChatIcon />}
//                     px={6}
//                     onClick={handleSendMessage}
//                     isDisabled={isLoadingMessages}
//                   >
//                     Send
//                   </Button>
//                 </Flex>
//               ) : (
//                 <Text textAlign="center" fontSize="sm" color="gray.500">
//                   Your free 24-hour window is over.{' '}
//                   <Text as="span" color="green.500" fontWeight="medium">
//                     WhatsApp via your own personal number.
//                   </Text>
//                 </Text>
//               )}
//             </Box>
//           </Box>
//         </Flex>
//       </Box>
//     </>
//   );
// }

// import {
//   Box,
//   Flex,
//   Text,
//   Avatar,
//   Switch,
//   IconButton,
//   Input,
//   Button,
//   Spinner,
//   Badge,
// } from '@chakra-ui/react';
// import { RepeatIcon, ChatIcon } from '@chakra-ui/icons';
// import React, { useEffect, useRef, useState } from 'react';
// import { useDispatch, useSelector } from 'react-redux';
// import { useLocation } from 'react-router-dom';
// import { Check, CheckCheck, XCircle } from 'lucide-react';

// import { chatContacts } from '../../../../../redux/actions/contact.action';
// import {
//   sendMessage,
//   getHistory,
//   appendMessage,
//   updateMessageStatus,
// } from '../../../../../redux/actions/Chat.action';
// import { toast } from 'react-toastify';
// import socket from '../../../../../socket';
// import dayjs from 'dayjs';
// import localizedFormat from 'dayjs/plugin/localizedFormat';
// import { BsFillCircleFill } from 'react-icons/bs';
// dayjs.extend(localizedFormat);

// let lastMessageDate = null;

// export default function ChatUI() {
//   const messagesEndRef = useRef(null);
//   const dispatch = useDispatch();
//   const { state } = useLocation();
//   const contacts = useSelector((state) => state.contact || {});
//   const chatState = useSelector((state) => state.chat || {});
//   const [selectedContact, setSelectedContact] = useState(null);
//   const [messageInput, setMessageInput] = useState('');
//   const [isLoadingMessages, setIsLoadingMessages] = useState(false);
//   const adminId = localStorage.getItem('id');

//   // Filter contacts if group is selected from GroupList
//   const groupContactIds = state?.groupContactIds || [];
//   const filteredContacts = groupContactIds.length
//     ? contacts.chatContact?.data?.filter((contact) =>
//         groupContactIds.includes(contact._id),
//       ) || []
//     : contacts.chatContact?.data || [];

//   useEffect(() => {
//     if (adminId) {
//       socket.emit('join', adminId); // Join the admin room
//     }
//   }, [adminId]);

//   useEffect(() => {
//     const handleNewMessage = (msg) => {
//       console.log('📩 New message received:', msg);

//       // If it's for the currently selected contact
//       if (
//         (msg.from === selectedContact?.phoneNumber &&
//           msg.direction === 'inbound') ||
//         (msg.to === selectedContact?.phoneNumber &&
//           msg.direction === 'outbound')
//       ) {
//         const newMsg = {
//           _id: msg._id || Math.random().toString(), // Use messageId for consistency
//           from: msg.from,
//           to: msg.to,
//           text: msg.text,
//           type: msg.type,
//           direction: msg.direction,
//           timestamp: new Date(msg.timestamp), // Ensure Date object
//           status: msg.status || 'RECEIVED',
//           messageId: msg.messageId,
//         };
//         console.log('newMsg', newMsg);
//         dispatch(appendMessage(newMsg));
//         dispatch(chatContacts());
//       }
//     };

//     const handleStatusUpdate = ({ messageId, status, timestamp }) => {
//       console.log('📬 Status update received:', {
//         messageId,
//         status,
//         timestamp,
//       });

//       if (selectedContact) {
//         dispatch(updateMessageStatus({ messageId, status, timestamp }));

//         // dispatch({
//         //   type: 'UPDATE_MESSAGE_STATUS',
//         //   payload: {
//         //     messageId,
//         //     status,
//         //     timestamp: new Date(timestamp),
//         //   },
//         // });
//       }
//     };

//     socket.on('new-message', handleNewMessage);
//     socket.on('message:status_update', handleStatusUpdate);

//     return () => {
//       socket.off('new-message', handleNewMessage);
//       socket.off('message:status_update', handleStatusUpdate);
//     };
//   }, [selectedContact, dispatch]);

//   // Fetch contacts
//   useEffect(() => {
//     dispatch(chatContacts());
//   }, [dispatch]);

//   // Set first contact as default
//   useEffect(() => {
//     if (filteredContacts.length > 0 && !selectedContact) {
//       setSelectedContact(filteredContacts[0]);
//     }
//   }, [filteredContacts, selectedContact]);

//   // Fetch message history for selected contact
//   useEffect(() => {
//     if (selectedContact?.phoneNumber) {
//       setIsLoadingMessages(true);
//       dispatch(getHistory(selectedContact.phoneNumber)).finally(() => {
//         setIsLoadingMessages(false);
//       });
//     }
//   }, [selectedContact, dispatch]);

//   // Map chat history to messages
//   const messages =
//     chatState?.history?.messages?.map((msg) => ({
//       id: msg.id, // Use id (maps to messageId)
//       text: msg.text,
//       timestamp: new Date(msg.timestamp),
//       isSent: msg.direction === 'outbound',
//       status: msg.status,
//       type: msg.type,
//     })) || [];

//   // Scroll to bottom on message update
//   useEffect(() => {
//     messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
//   }, [messages]);

//   // Send text message
//   const handleSendMessage = async () => {
//     if (!selectedContact || !messageInput) {
//       toast.warn('Please select a contact and enter a message.');
//       return;
//     }

//     const payload = {
//       to: selectedContact.phoneNumber,
//       text: messageInput,
//     };

//     try {
//       await dispatch(sendMessage(payload));
//       setMessageInput('');
//       // toast.success('Message sent successfully.');
//       dispatch(chatContacts()); // Update contact list for lastMessageTime
//     } catch (error) {
//       toast.error('Failed to send message.');
//     }
//   };
//   // Handle Enter key press
//   const handleKeyDown = (e) => {
//     if (e.key === 'Enter' && !e.shiftKey) {
//       e.preventDefault(); // Prevent new line
//       handleSendMessage();
//     }
//   };
//   function formatLastMessageTime(dateString) {
//     const date = new Date(dateString);
//     const now = new Date();

//     const isToday = date.toDateString() === now.toDateString();
//     const isYesterday =
//       date.toDateString() ===
//       new Date(now.setDate(now.getDate() - 1)).toDateString();

//     if (isToday) return 'Today';
//     if (isYesterday) return 'Yesterday';

//     return date.toLocaleDateString(); // fallback to date string like 7/30/2025
//   }

//   const isWithin24Hours = () => {
//     if (!selectedContact?.lastIncomingMessageTime) return false;

//     const lastIncoming = dayjs(selectedContact.lastIncomingMessageTime);
//     const now = dayjs();

//     return now.diff(lastIncoming, 'hour') <= 24;
//   };

//   return (
//     <>
//       <Box
//         h="calc(100vh - 120px)"
//         bg="gray.50"
//         p={{ base: 2, md: 4 }}
//         display="flex"
//         flexDirection="column"
//         boxShadow="md"
//         borderRadius="lg"
//         mt={16}
//       >
//         <Flex
//           bg="white"
//           flex="1"
//           borderRadius="md"
//           overflow="hidden"
//           boxShadow="sm"
//           direction={{ base: 'column', md: 'row' }}
//         >
//           {/* Left – Contact List */}
//           {/* <Box
//             w={{ base: '100%', md: '35%' }}
//             borderRight={{ md: '1px solid #e2e8f0' }}
//             overflowY="auto"
//             bg="white"
//             maxHeight="100%"
//           >
//             <Box
//               position="sticky"
//               top="0"
//               zIndex="10"
//               bg="blue.50"
//               px={4}
//               py={3}
//               borderBottom="1px solid #e2e8f0"
//             >
//               <Text fontWeight="bold" fontSize="lg" color="gray.800">
//                 Chats ({filteredContacts.length})
//               </Text>
//             </Box>
//             {!contacts?.chatContact?.data ? (
//               <Text p={4} color="gray.500" textAlign="center">
//                 <Spinner size="sm" mr={2} />
//                 Loading...
//               </Text>
//             ) : filteredContacts.length === 0 ? (
//               <Text p={4} color="gray.500" textAlign="center">
//                 No contacts found.
//               </Text>
//             ) : (
//               filteredContacts.map((contact) => (
//                 <Flex
//                   key={contact._id}
//                   p={3}
//                   align="center"
//                   bg={
//                     selectedContact?._id === contact._id ? 'blue.100' : 'white'
//                   }
//                   _hover={{ bg: 'gray.100' }}
//                   cursor="pointer"
//                   borderBottom="1px solid #f0f0f0"
//                   transition="background 0.2s"
//                   onClick={() => setSelectedContact(contact)}
//                 >
//                   <Avatar
//                     name={`${contact.fname || ''} ${contact.lname || ''}`}
//                     size="sm"
//                   />
//                   <Box ml={3} flex="1">
//                     <Text fontWeight="semibold" fontSize="md" color={contact.newMessage ? 'green' : 'gray.800'}>
//                       {contact.fname || ''} {contact.lname || ''}
//                     </Text>
//                     <Text fontSize="sm" color="gray.500">
//                       {contact.phoneNumber || 'N/A'}
//                     </Text>
//                     {!contact.newMessage && (
//                       <BsFillCircleFill
//                         size={10}
//                         color="green"
//                         title="New message"
//                       />
//                     )}
//                   </Box>
//                   <Box ml="auto" textAlign="right">
//                     <Text fontSize="xs" color="gray.500">
//                       {formatLastMessageTime(contact?.lastMessageTime)}
//                     </Text>
//                   </Box>
//                 </Flex>
//               ))
//             )}
//           </Box> */}
//           <Box
//             w={{ base: '100%', md: '35%' }}
//             borderRight={{ md: '1px solid #e2e8f0' }}
//             overflowY="auto"
//             bg="white"
//             maxHeight="100%"
//           >
//             <Box
//               position="sticky"
//               top="0"
//               zIndex="10"
//               bg="blue.50"
//               px={4}
//               py={3}
//               borderBottom="1px solid #e2e8f0"
//             >
//               <Text fontWeight="bold" fontSize="lg" color="gray.800">
//                 Chats ({filteredContacts.length})
//               </Text>
//             </Box>
//             {!contacts?.chatContact?.data ? (
//               <Text p={4} color="gray.500" textAlign="center">
//                 <Spinner size="sm" mr={2} />
//                 Loading...
//               </Text>
//             ) : filteredContacts.length === 0 ? (
//               <Text p={4} color="gray.500" textAlign="center">
//                 No contacts found.
//               </Text>
//             ) : (
//               filteredContacts.map((contact) => (
//                 <Flex
//                   key={contact._id}
//                   p={3}
//                   align="center"
//                   bg={
//                     selectedContact?._id === contact._id ? 'blue.100' : 'white'
//                   }
//                   _hover={{ bg: 'gray.100' }}
//                   cursor="pointer"
//                   borderBottom="1px solid #f0f0f0"
//                   transition="background 0.2s"
//                   onClick={() => setSelectedContact(contact)}
//                 >
//                   <Avatar
//                     name={`${contact.fname || ''} ${contact.lname || ''}`}
//                     size="sm"
//                   />
//                   <Box
//                     ml={3}
//                     flex="1"
//                     display="flex"
//                     alignItems="center"
//                     gap={2}
//                   >
//                     <Text
//                       fontWeight="semibold"
//                       fontSize="md"
//                       color={contact.newMessage ? 'green.600' : 'gray.800'}
//                     >
//                       {contact.fname || ''} {contact.lname || ''}
//                     </Text>
//                     {contact.newMessage && (
//                       <BsFillCircleFill
//                         size={10}
//                         color="green"
//                         title="New message"
//                       />
//                     )}
//                   </Box>
//                   <Box ml="auto" textAlign="right">
//                     <Text fontSize="xs" color="gray.500">
//                       {formatLastMessageTime(contact?.lastMessageTime)}
//                     </Text>
//                   </Box>
//                 </Flex>
//               ))
//             )}
//           </Box>

//           {/* Right – Chat Section */}
//           <Box
//             w={{ base: '100%', md: '65%' }}
//             display="flex"
//             flexDirection="column"
//             bg="white"
//             maxHeight="100%"
//           >
//             <Box
//               position="sticky"
//               top="0"
//               zIndex="10"
//               bg="blue.50"
//               px={4}
//               py={3}
//               borderBottom="1px solid #e2e8f0"
//             >
//               <Flex align="center">
//                 <Avatar
//                   name={
//                     selectedContact
//                       ? `${selectedContact.fname || ''} ${
//                           selectedContact.lname || ''
//                         }`
//                       : 'No Contact'
//                   }
//                   size="sm"
//                 />
//                 <Box ml={3}>
//                   <Text fontWeight="semibold" fontSize="md" color="gray.800">
//                     {selectedContact
//                       ? `${selectedContact.fname || ''} ${
//                           selectedContact.lname || ''
//                         }`
//                       : 'Select a Contact'}
//                   </Text>
//                   <Text fontSize="sm" color="gray.600">
//                     {selectedContact?.phoneNumber || 'N/A'}
//                   </Text>
//                 </Box>
//                 <Flex ml="auto" align="center" gap={3}>
//                   <IconButton
//                     icon={<RepeatIcon />}
//                     size="sm"
//                     aria-label="Refresh"
//                     colorScheme="blue"
//                     variant="ghost"
//                     onClick={() =>
//                       selectedContact &&
//                       dispatch(getHistory(selectedContact.phoneNumber))
//                     }
//                   />
//                 </Flex>
//               </Flex>
//             </Box>

//             {/* Chat Messages */}
//             <Box flex="1" overflowY="auto" px={4} py={4} maxHeight="100%">
//               {selectedContact ? (
//                 isLoadingMessages ? (
//                   <Text p={4} color="gray.500" textAlign="center">
//                     <Spinner size="sm" mr={2} />
//                     Loading messages...
//                   </Text>
//                 ) : messages.length > 0 ? (
//                   messages.map((msg, index) => {
//                     const isOutbound =
//                       msg.direction === 'outbound' || msg.isSent;
//                     const msgDate = dayjs(msg.timestamp).format('DD MMM YYYY');
//                     const showDateHeader = msgDate !== lastMessageDate;
//                     lastMessageDate = msgDate;

//                     const status = (msg.status || '').toLowerCase();

//                     return (
//                       <React.Fragment key={msg.id}>
//                         {showDateHeader && (
//                           <Text
//                             textAlign="center"
//                             fontSize="xs"
//                             color="gray.500"
//                             mb={2}
//                             mt={index === 0 ? 0 : 4}
//                           >
//                             {msgDate}
//                           </Text>
//                         )}
//                         <Box
//                           bg={isOutbound ? 'gray.200' : '#adf1fc'}
//                           px={4}
//                           py={2}
//                           borderRadius="lg"
//                           mb={3}
//                           maxW="50%"
//                           alignSelf={isOutbound ? 'flex-end' : 'flex-start'}
//                           boxShadow="sm"
//                           transition="transform 0.3s"
//                           marginLeft={isOutbound ? 'auto' : '0'}
//                         >
//                           <Text fontSize="sm" color="gray.800">
//                             {msg.text}
//                           </Text>
//                           <Flex
//                             align="center"
//                             mt={1}
//                             gap={2}
//                             justify="flex-end"
//                           >
//                             <Text fontSize="xs" color="gray.500">
//                               {dayjs(msg.timestamp).format('hh:mm A')}
//                             </Text>
//                             {isOutbound && (
//                               <>
//                                 {status === 'failed' && (
//                                   <XCircle
//                                     size={16}
//                                     color="red"
//                                     title="Failed"
//                                   />
//                                 )}
//                                 {status === 'sent' && (
//                                   <Check size={16} color="gray" title="Sent" />
//                                 )}
//                                 {status === 'delivered' && (
//                                   <CheckCheck
//                                     size={16}
//                                     color="gray"
//                                     title="Delivered"
//                                   />
//                                 )}
//                                 {status === 'read' && (
//                                   <CheckCheck
//                                     size={16}
//                                     color="#34B7F1"
//                                     title="Read"
//                                   />
//                                 )}
//                               </>
//                             )}
//                           </Flex>
//                         </Box>
//                       </React.Fragment>
//                     );
//                   })
//                 ) : (
//                   <Text color="gray.500" textAlign="center" py={4}>
//                     No messages found.
//                   </Text>
//                 )
//               ) : (
//                 <Text color="gray.500" textAlign="center" py={4}>
//                   Select a contact to view messages.
//                 </Text>
//               )}
//               <div ref={messagesEndRef} />
//             </Box>

//             {/* Footer */}
//             <Box
//               p={4}
//               borderTop="1px solid #e2e8f0"
//               bg="white"
//               position="sticky"
//               bottom="0"
//             >
//               {selectedContact && isWithin24Hours() ? (
//                 <Flex align="center" gap={2} mb={2}>
//                   <Input
//                     placeholder="Type a message..."
//                     size="md"
//                     borderRadius="md"
//                     bg="gray.50"
//                     _focus={{ borderColor: 'blue.500', bg: 'white' }}
//                     value={messageInput}
//                     onChange={(e) => setMessageInput(e.target.value)}
//                     onKeyDown={handleKeyDown}
//                   />
//                   <Button
//                     colorScheme="blue"
//                     size="md"
//                     leftIcon={<ChatIcon />}
//                     px={6}
//                     onClick={handleSendMessage}
//                     isDisabled={isLoadingMessages}
//                   >
//                     Send
//                   </Button>
//                 </Flex>
//               ) : (
//                 <Text textAlign="center" fontSize="sm" color="gray.500">
//                   Your free 24-hour window is over.{' '}
//                   <Text as="span" color="green.500" fontWeight="medium">
//                     WhatsApp via your own personal number.
//                   </Text>
//                 </Text>
//               )}
//             </Box>
//           </Box>
//         </Flex>
//       </Box>
//     </>
//   );
// }

import {
  Box,
  Flex,
  Text,
  Avatar,
  Switch,
  IconButton,
  Input,
  Button,
  Spinner,
  Badge,
} from '@chakra-ui/react';
import { RepeatIcon, ChatIcon } from '@chakra-ui/icons';
import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import { Check, CheckCheck, XCircle } from 'lucide-react';

import { chatContacts } from '../../../../../redux/actions/contact.action';
import {
  sendMessage,
  getHistory,
  appendMessage,
  updateMessageStatus,
} from '../../../../../redux/actions/Chat.action';
import { toast } from 'react-toastify';
import socket from '../../../../../socket';
import dayjs from 'dayjs';
import localizedFormat from 'dayjs/plugin/localizedFormat';
import { BsFillCircleFill } from 'react-icons/bs';
dayjs.extend(localizedFormat);

let lastMessageDate = null;

export default function ChatUI() {
  const messagesEndRef = useRef(null);
  const dispatch = useDispatch();
  const { state } = useLocation();
  const contacts = useSelector((state) => state.contact || {});
  const chatState = useSelector((state) => state.chat || {});
  const [selectedContact, setSelectedContact] = useState(null);
  const [messageInput, setMessageInput] = useState('');
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [filterMode, setFilterMode] = useState('all'); // 'all' or 'unread'
  const adminId = localStorage.getItem('id');

  // Filter contacts if group is selected from GroupList
  const groupContactIds = state?.groupContactIds || [];
  const allContacts = groupContactIds.length
    ? contacts.chatContact?.data?.filter((contact) =>
        groupContactIds.includes(contact._id),
      ) || []
    : contacts.chatContact?.data || [];

  // Apply filter for unread messages
  const filteredContacts = filterMode === 'unread'
    ? allContacts.filter(contact => contact.newMessage === true)
    : allContacts;

  useEffect(() => {
    if (adminId) {
      socket.emit('join', adminId); // Join the admin room
    }
  }, [adminId]);

  useEffect(() => {
    const handleNewMessage = (msg) => {
      console.log('📩 New message received:', msg);

      // If it's for the currently selected contact
      if (
        (msg.from === selectedContact?.phoneNumber &&
          msg.direction === 'inbound') ||
        (msg.to === selectedContact?.phoneNumber &&
          msg.direction === 'outbound')
      ) {
        const newMsg = {
          _id: msg._id || Math.random().toString(), // Use messageId for consistency
          from: msg.from,
          to: msg.to,
          text: msg.text,
          type: msg.type,
          direction: msg.direction,
          timestamp: new Date(msg.timestamp), // Ensure Date object
          status: msg.status || 'RECEIVED',
          messageId: msg.messageId,
        };
        console.log('newMsg', newMsg);
        dispatch(appendMessage(newMsg));
        dispatch(chatContacts());
      }
    };

    const handleStatusUpdate = ({ messageId, status, timestamp }) => {
      console.log('📬 Status update received:', {
        messageId,
        status,
        timestamp,
      });

      if (selectedContact) {
        dispatch(updateMessageStatus({ messageId, status, timestamp }));

        // dispatch({
        //   type: 'UPDATE_MESSAGE_STATUS',
        //   payload: {
        //     messageId,
        //     status,
        //     timestamp: new Date(timestamp),
        //   },
        // });
      }
    };

    socket.on('new-message', handleNewMessage);
    socket.on('message:status_update', handleStatusUpdate);

    return () => {
      socket.off('new-message', handleNewMessage);
      socket.off('message:status_update', handleStatusUpdate);
    };
  }, [selectedContact, dispatch]);

  // Fetch contacts
  useEffect(() => {
    dispatch(chatContacts());
  }, [dispatch]);

  // Set first contact as default
  useEffect(() => {
    if (filteredContacts.length > 0 && !selectedContact) {
      setSelectedContact(filteredContacts[0]);
    }
  }, [filteredContacts, selectedContact]);

  // Fetch message history for selected contact
  useEffect(() => {
    if (selectedContact?.phoneNumber) {
      setIsLoadingMessages(true);
      dispatch(getHistory(selectedContact.phoneNumber)).finally(() => {
        setIsLoadingMessages(false);
      });
    }
  }, [selectedContact, dispatch]);

  // Map chat history to messages
  const messages =
    chatState?.history?.messages?.map((msg) => ({
      id: msg.id, // Use id (maps to messageId)
      text: msg.text,
      timestamp: new Date(msg.timestamp),
      isSent: msg.direction === 'outbound',
      status: msg.status,
      type: msg.type,
    })) || [];

  // Scroll to bottom on message update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Send text message
  const handleSendMessage = async () => {
    if (!selectedContact || !messageInput) {
      toast.warn('Please select a contact and enter a message.');
      return;
    }

    const payload = {
      to: selectedContact.phoneNumber,
      text: messageInput,
    };

    try {
      await dispatch(sendMessage(payload));
      setMessageInput('');
      // toast.success('Message sent successfully.');
      dispatch(chatContacts()); // Update contact list for lastMessageTime
    } catch (error) {
      toast.error('Failed to send message.');
    }
  };
  // Handle Enter key press
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault(); // Prevent new line
      handleSendMessage();
    }
  };
  function formatLastMessageTime(dateString) {
    const date = new Date(dateString);
    const now = new Date();

    const isToday = date.toDateString() === now.toDateString();
    const isYesterday =
      date.toDateString() ===
      new Date(now.setDate(now.getDate() - 1)).toDateString();

    if (isToday) return 'Today';
    if (isYesterday) return 'Yesterday';

    return date.toLocaleDateString(); // fallback to date string like 7/30/2025
  }

  const isWithin24Hours = () => {
    if (!selectedContact?.lastIncomingMessageTime) return false;

    const lastIncoming = dayjs(selectedContact.lastIncomingMessageTime);
    const now = dayjs();

    return now.diff(lastIncoming, 'hour') <= 24;
  };

  return (
    <>
      <Box
        h="calc(100vh - 120px)"
        bg="gray.50"
        p={{ base: 2, md: 4 }}
        display="flex"
        flexDirection="column"
        boxShadow="md"
        borderRadius="lg"
        mt={16}
      >
        <Flex
          bg="white"
          flex="1"
          borderRadius="md"
          overflow="hidden"
          boxShadow="sm"
          direction={{ base: 'column', md: 'row' }}
        >
          {/* Left – Contact List */}
          <Box
            w={{ base: '100%', md: '35%' }}
            borderRight={{ md: '1px solid #e2e8f0' }}
            overflowY="auto"
            bg="white"
            maxHeight="100%"
          >
            <Box
              position="sticky"
              top="0"
              zIndex="10"
              bg="blue.50"
              px={4}
              py={3}
              borderBottom="1px solid #e2e8f0"
            >
              <Flex align="center" justify="space-between">
                <Text fontWeight="bold" fontSize="lg" color="gray.800">
                  Chats ({filteredContacts.length})
                </Text>
                <Flex gap={2}>
                  <Button
                    size="sm"
                    variant={filterMode === 'all' ? 'solid' : 'ghost'}
                    colorScheme="blue"
                    onClick={() => setFilterMode('all')}
                  >
                    All
                  </Button>
                  <Button
                    size="sm"
                    variant={filterMode === 'unread' ? 'solid' : 'ghost'}
                    colorScheme="green"
                    onClick={() => setFilterMode('unread')}
                  >
                    Unread
                  </Button>
                </Flex>
              </Flex>
            </Box>
            {!contacts?.chatContact?.data ? (
              <Text p={4} color="gray.500" textAlign="center">
                <Spinner size="sm" mr={2} />
                Loading...
              </Text>
            ) : filteredContacts.length === 0 ? (
              <Text p={4} color="gray.500" textAlign="center">
                No contacts found.
              </Text>
            ) : (
              filteredContacts.map((contact) => (
                <Flex
                  key={contact._id}
                  p={3}
                  align="center"
                  bg={
                    selectedContact?._id === contact._id ? 'blue.100' : 'white'
                  }
                  _hover={{ bg: 'gray.100' }}
                  cursor="pointer"
                  borderBottom="1px solid #f0f0f0"
                  transition="background 0.2s"
                  onClick={() => setSelectedContact(contact)}
                >
                  <Avatar
                    name={`${contact.fname || ''} ${contact.lname || ''}`}
                    size="sm"
                  />
                  <Box
                    ml={3}
                    flex="1"
                    display="flex"
                    alignItems="center"
                    gap={2}
                  >
                    <Text
                      fontWeight="semibold"
                      fontSize="md"
                      color={contact.newMessage ? 'green.600' : 'gray.800'}
                    >
                      {contact.fname || ''} {contact.lname || ''}
                    </Text>
                    {contact.newMessage && (
                      <BsFillCircleFill
                        size={10}
                        color="green"
                        title="New message"
                      />
                    )}
                  </Box>
                  <Box ml="auto" textAlign="right">
                    <Text fontSize="xs" color="gray.500">
                      {formatLastMessageTime(contact?.lastMessageTime)}
                    </Text>
                  </Box>
                </Flex>
              ))
            )}
          </Box>

          {/* Right – Chat Section */}
          <Box
            w={{ base: '100%', md: '65%' }}
            display="flex"
            flexDirection="column"
            bg="white"
            maxHeight="100%"
          >
            <Box
              position="sticky"
              top="0"
              zIndex="10"
              bg="blue.50"
              px={4}
              py={3}
              borderBottom="1px solid #e2e8f0"
            >
              <Flex align="center">
                <Avatar
                  name={
                    selectedContact
                      ? `${selectedContact.fname || ''} ${
                          selectedContact.lname || ''
                        }`
                      : 'No Contact'
                  }
                  size="sm"
                />
                <Box ml={3}>
                  <Text fontWeight="semibold" fontSize="md" color="gray.800">
                    {selectedContact
                      ? `${selectedContact.fname || ''} ${
                          selectedContact.lname || ''
                        }`
                      : 'Select a Contact'}
                  </Text>
                  <Text fontSize="sm" color="gray.600">
                    {selectedContact?.phoneNumber || 'N/A'}
                  </Text>
                </Box>
                <Flex ml="auto" align="center" gap={3}>
                  <IconButton
                    icon={<RepeatIcon />}
                    size="sm"
                    aria-label="Refresh"
                    colorScheme="blue"
                    variant="ghost"
                    onClick={() =>
                      selectedContact &&
                      dispatch(getHistory(selectedContact.phoneNumber))
                    }
                  />
                </Flex>
              </Flex>
            </Box>

            {/* Chat Messages */}
            <Box flex="1" overflowY="auto" px={4} py={4} maxHeight="100%">
              {selectedContact ? (
                isLoadingMessages ? (
                  <Text p={4} color="gray.500" textAlign="center">
                    <Spinner size="sm" mr={2} />
                    Loading messages...
                  </Text>
                ) : messages.length > 0 ? (
                  messages.map((msg, index) => {
                    const isOutbound =
                      msg.direction === 'outbound' || msg.isSent;
                    const msgDate = dayjs(msg.timestamp).format('DD MMM YYYY');
                    const showDateHeader = msgDate !== lastMessageDate;
                    lastMessageDate = msgDate;

                    const status = (msg.status || '').toLowerCase();

                    return (
                      <React.Fragment key={msg.id}>
                        {showDateHeader && (
                          <Text
                            textAlign="center"
                            fontSize="xs"
                            color="gray.500"
                            mb={2}
                            mt={index === 0 ? 0 : 4}
                          >
                            {msgDate}
                          </Text>
                        )}
                        <Box
                          bg={isOutbound ? 'gray.200' : '#adf1fc'}
                          px={4}
                          py={2}
                          borderRadius="lg"
                          mb={3}
                          maxW="50%"
                          alignSelf={isOutbound ? 'flex-end' : 'flex-start'}
                          boxShadow="sm"
                          transition="transform 0.3s"
                          marginLeft={isOutbound ? 'auto' : '0'}
                        >
                          <Text fontSize="sm" color="gray.800">
                            {msg.text}
                          </Text>
                          <Flex
                            align="center"
                            mt={1}
                            gap={2}
                            justify="flex-end"
                          >
                            <Text fontSize="xs" color="gray.500">
                              {dayjs(msg.timestamp).format('hh:mm A')}
                            </Text>
                            {isOutbound && (
                              <>
                                {status === 'failed' && (
                                  <XCircle
                                    size={16}
                                    color="red"
                                    title="Failed"
                                  />
                                )}
                                {status === 'sent' && (
                                  <Check size={16} color="gray" title="Sent" />
                                )}
                                {status === 'delivered' && (
                                  <CheckCheck
                                    size={16}
                                    color="gray"
                                    title="Delivered"
                                  />
                                )}
                                {status === 'read' && (
                                  <CheckCheck
                                    size={16}
                                    color="#34B7F1"
                                    title="Read"
                                  />
                                )}
                              </>
                            )}
                          </Flex>
                        </Box>
                      </React.Fragment>
                    );
                  })
                ) : (
                  <Text color="gray.500" textAlign="center" py={4}>
                    No messages found.
                  </Text>
                )
              ) : (
                <Text color="gray.500" textAlign="center" py={4}>
                  Select a contact to view messages.
                </Text>
              )}
              <div ref={messagesEndRef} />
            </Box>

            {/* Footer */}
            <Box
              p={4}
              borderTop="1px solid #e2e8f0"
              bg="white"
              position="sticky"
              bottom="0"
            >
              {selectedContact && isWithin24Hours() ? (
                <Flex align="center" gap={2} mb={2}>
                  <Input
                    placeholder="Type a message..."
                    size="md"
                    borderRadius="md"
                    bg="gray.50"
                    _focus={{ borderColor: 'blue.500', bg: 'white' }}
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                  />
                  <Button
                    colorScheme="blue"
                    size="md"
                    leftIcon={<ChatIcon />}
                    px={6}
                    onClick={handleSendMessage}
                    isDisabled={isLoadingMessages}
                  >
                    Send
                  </Button>
                </Flex>
              ) : (
                <Text textAlign="center" fontSize="sm" color="gray.500">
                  Your free 24-hour window is over.{' '}
                  <Text as="span" color="green.500" fontWeight="medium">
                    WhatsApp via your own personal number.
                  </Text>
                </Text>
              )}
            </Box>
          </Box>
        </Flex>
      </Box>
    </>
  );
}