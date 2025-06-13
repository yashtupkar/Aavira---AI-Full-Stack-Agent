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

    console.log(response.data);

    dispatch(setUser({ user: response.data, token }));
  } catch (error) {
    console.error(
      "Error fetching user data:",
      error.response?.data || error.message
    );
    // You might want to handle the error in your Redux store as well
    // For example: dispatch(authError(error.response?.data || error.message));
  }
};
