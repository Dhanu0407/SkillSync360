import React from "react";
import Header from "./components/Header.jsx";   // ✅ correct relative path
import Footer from "./components/Footer.jsx";   // ✅ correct relative path

const withLayout = (WrappedComponent) => {
  return function LayoutWrapper(props) {
    return (
      <>
        <Header />
        <main style={{ minHeight: "calc(100vh - 200px)" }}>
          <WrappedComponent {...props} />
        </main>
        <Footer />
      </>
    );
  };
};

export default withLayout;
