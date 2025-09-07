import React from "react";
import Navbar from "../components/globalComponents/Navbar";
import Pricing from "../components/globalComponents/Pricing";
import Footer from "../components/globalComponents/Footer";
import AppSideBar from "../components/globalComponents/AppSideBar";
import Layout from "../layout/layout";

const PricingPage = () => {
  return (
    <Layout>
      <div className="pt-10">
        <Pricing />
        <Footer />
      </div>
    </Layout>
  );
};

export default PricingPage;
