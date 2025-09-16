import axios from 'axios';

const API_URL = 'http://localhost:5000';  // Your Flask backend

const instance = axios.create({
  baseURL: API_URL,
  withCredentials: true,  // <-- important for sending cookies/session
});

export default instance;
