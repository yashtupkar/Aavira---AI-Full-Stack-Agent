import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { GoogleOAuthProvider } from "@react-oauth/google";

import { Provider } from "react-redux";
import { store } from "../redux/store.js";
import { UserProvider } from "./context/UserDetailContext.jsx";
import { AppThemeProvider } from "./context/AppThemeContext.jsx";

const Root = () => {
 

  return (
    <StrictMode>
      <AppThemeProvider>
        <Provider store={store}>
          <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
            <UserProvider>
              <App />
            </UserProvider>
          </GoogleOAuthProvider>
        </Provider>
      </AppThemeProvider>
    </StrictMode>
  );
};

createRoot(document.getElementById("root")).render(<Root />);
