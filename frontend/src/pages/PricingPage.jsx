import React from 'react'
import Navbar from '../components/Navbar'
import Pricing from '../components/Pricing'
import Footer from '../components/Footer'
import AppSideBar from '../components/AppSideBar'
import Layout from '../layout/layout'

const PricingPage = () => {
  return (
    <Layout>
      <Pricing />
      <Footer />
    </Layout>
  );
}

export default PricingPage