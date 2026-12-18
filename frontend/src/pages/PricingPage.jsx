import React from "react";
import Navbar from "../components/globalComponents/Navbar";
import Pricing from "../components/globalComponents/Pricing";
import Footer from "../components/globalComponents/Footer";
import AppSideBar from "../components/globalComponents/AppSideBar";
import Layout from "../layout/layout";
import { Helmet } from "react-helmet";

const PricingPage = () => {
  return (
    <Layout>
      <Helmet>
        <title>Pricing & Plans - aavira</title>
      </Helmet>
      <div className="pt-14 bg-zinc-950 min-h-screen">
        <Pricing />
        <Footer />
      </div>
    </Layout>
  );
};

export default PricingPage;
