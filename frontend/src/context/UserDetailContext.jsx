// import React, { createContext, useEffect, useState, useContext } from "react";
// import axios from "axios";

// const UserContext = createContext();

// export const UserProvider = ({ children }) => {
//   const [userDetails, setUserDetails] = useState(null);
//   const id = localStorage.getItem("userId");
//   const token = localStorage.getItem("token");
//   const apiURL = import.meta.env.VITE_BASE_URL;

//   const fetchUser = async () => {
//     try {
//       if (!id) return;
//       const response = await axios.get(`${apiURL}/auth/user/${id}`, {
//         headers: {
//           Authorization: `Bearer ${token}`,
//         },
//       });
//       setUserDetails(response.data);
//     } catch (error) {
//       console.error("Error fetching user:", error);
//     }
//   };

//   useEffect(() => {
//     fetchUser();
//   }, [id]);

//   return (
//     <UserContext.Provider value={{ userDetails, setUserDetails }}>
//       {children}
//     </UserContext.Provider>
//   );
// };

// export const userData = () => useContext(UserContext);
import React, { createContext, useEffect, useState, useContext } from "react";
import axios from "axios";

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [userDetails, setUserDetails] = useState(null);
  const id = localStorage.getItem("userId");
  const token = localStorage.getItem("token");
  const apiURL = import.meta.env.VITE_BASE_URL;

  const fetchUser = async () => {
    try {
      if (!id || !token) return;
      const response = await axios.get(`${apiURL}/auth/user/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setUserDetails(response.data);
    } catch (error) {
      console.error("Error fetching user:", error);
    }
  };

  useEffect(() => {
    // Fetch immediately once
    fetchUser();

    // Then start 2s interval polling
    const interval = setInterval(fetchUser, 2000);

    return () => clearInterval(interval); // Cleanup on unmount
  }, [id, token]);

  return (
    <UserContext.Provider value={{ userDetails, setUserDetails }}>
      {children}
    </UserContext.Provider>
  );
};

export const userData = () => useContext(UserContext);
