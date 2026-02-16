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
import React, { createContext, useEffect, useState, useContext, useRef } from "react";
import axios from "axios";
import { useDispatch } from "react-redux";
import { setUser } from "../../redux/authSlice";

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [userDetails, setUserDetails] = useState(null);
  const id = localStorage.getItem("userId");
  const token = localStorage.getItem("token");
  const apiURL = import.meta.env.VITE_BASE_URL;
  const lastFetchRef = useRef(null);
  const isFetchingRef = useRef(false);
  const dispatch = useDispatch();

  // Helper function to deep compare projects arrays
  const projectsEqual = (projects1, projects2) => {
    if (!projects1 && !projects2) return true;
    if (!projects1 || !projects2) return false;
    if (projects1.length !== projects2.length) return false;
    
    // Create maps for quick lookup
    const map1 = new Map(projects1.map(p => [p._id, { title: p.projectTitle, createdAt: p.createdAt }]));
    const map2 = new Map(projects2.map(p => [p._id, { title: p.projectTitle, createdAt: p.createdAt }]));
    
    // Check if all projects exist and have the same data
    for (const [id, data1] of map1.entries()) {
      const data2 = map2.get(id);
      if (!data2 || data1.title !== data2.title || data1.createdAt !== data2.createdAt) {
        return false;
      }
    }
    
    return true;
  };

  const collaboratedProjectsEqual = (proj1, proj2) => {
    if (!proj1 && !proj2) return true;
    if (!proj1 || !proj2) return false;
    if (proj1.length !== proj2.length) return false;
    // Simple length check for now, can be more detailed if needed
    return JSON.stringify(proj1) === JSON.stringify(proj2);
  };

  const fetchUser = async () => {
    // Prevent concurrent fetches
    if (isFetchingRef.current) return;
    
    const currentId = localStorage.getItem("userId");
    const currentToken = localStorage.getItem("token");

    try {
      if (!currentId || !currentToken) return;
      
      isFetchingRef.current = true;
      const response = await axios.get(`${apiURL}/auth/user/${currentId}`, {
        headers: {
          Authorization: `Bearer ${currentToken}`,
        },
      });
      
      // Update Redux store to keep it in sync
      dispatch(setUser({ user: response.data, token: currentToken }));

      // Only update state if data actually changed (especially projects)
      setUserDetails(prev => {
        if (!prev) return response.data;
        
        // Deep comparison for projects to avoid unnecessary re-renders
        const projectsChanged = !projectsEqual(prev.projects, response.data.projects);
        const subscriptionChanged = JSON.stringify(prev.subscription) !== JSON.stringify(response.data.subscription);
        const otherFieldsChanged = JSON.stringify({
          name: prev.name,
          email: prev.email,
          username: prev.username
        }) !== JSON.stringify({
          name: response.data.name,
          email: response.data.email,
          username: response.data.username
        });
        
        // Only update if something changed
        if (projectsChanged || subscriptionChanged || otherFieldsChanged) {
          return response.data;
        }
        
        return prev; // No changes, return previous state
      });
    } catch (error) {
      console.error("Error fetching user:", error);
    } finally {
      isFetchingRef.current = false;
      lastFetchRef.current = Date.now();
    }
  };

  useEffect(() => {
    if (!id || !token) {
      setUserDetails(null);
      return;
    }

    // Fetch immediately when id or token changes (including after login)
    fetchUser();

    // Poll every 30 seconds
    const interval = setInterval(() => {
      const timeSinceLastFetch = Date.now() - (lastFetchRef.current || 0);
      if (timeSinceLastFetch >= 25000) {
        fetchUser();
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [id, token, apiURL]);

  return (
    <UserContext.Provider value={{ userDetails, setUserDetails, refetchUser: fetchUser }}>
      {children}
    </UserContext.Provider>
  );
};

export const userData = () => useContext(UserContext);
