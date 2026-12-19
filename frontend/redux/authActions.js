import axios from "axios";
import { setUser } from "./authSlice";

export const fetchUserData = async (token, userId, dispatch) => {
  const apiURL = import.meta.env.VITE_BASE_URL;

  try {
    const response = await axios.get(`${apiURL}/auth/user/${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });



    dispatch(setUser({ user: response.data, token }));
  } catch (error) {
    console.error(
      "Error fetching user data:",
      error.response?.data || error.message
    );

  }
};
