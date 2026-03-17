// socket.js
import { io } from 'socket.io-client';
import { BASEURL } from './baseUrl';

const socket = io(BASEURL); // Or your production backend URL


export default socket;
