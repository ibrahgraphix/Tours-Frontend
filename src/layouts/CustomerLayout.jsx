// src/layouts/CustomerLayout.jsx
import React from "react";
import CustomerNavbar from "../components/CustomerNavbar/CustomerNavbar";
import CustomerFooter from "../components/CustomerFooter/CustomerFooter";
import { Outlet } from "react-router-dom";

const CustomerLayout = () => {
  return (
    <>
      <CustomerNavbar />
      <main
        style={{ background: "var(--color-bg)", color: "var(--color-text)" }}
      >
        <Outlet />
      </main>
      <CustomerFooter />
    </>
  );
};

export default CustomerLayout;
