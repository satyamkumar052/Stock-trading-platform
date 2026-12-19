import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./index.css";
import ScrollToTop from "./ScrollToTop";
import Homepage from "./landing_page/home/HomePage";
import AboutPage from "./landing_page/about/AboutPage";
import ProductPage from "./landing_page/products/ProductPage";
import PricingPage from "./landing_page/pricing/PricingPage";
import SupportPage from "./landing_page/support/SupportPage";
import Navbar from "./landing_page/Navbar";
import Footer from "./landing_page/Footer";
import PageNotFound from "./landing_page/PageNotFound";
import AuthForm from "./landing_page/AuthForm";
import Home from "./landing_page/Home";
import BackendStatus, { useBackendStatus } from "./BackendStatus";
import { api } from "./config";

function Platform() {
  const backend = useBackendStatus(api.replace(/\/$/, "") + "/");
  const backendReady = backend.status === "ready";

  return <>
    <ScrollToTop />
    <Navbar />
    <main id="main">
      <BackendStatus {...backend} />
      <Routes>
        <Route path="/" element={<Homepage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/product" element={<ProductPage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/support" element={<SupportPage />} />
        <Route path="/signup" element={<AuthForm key="signup" signup backendReady={backendReady} />} />
        <Route path="/login" element={<AuthForm key="login" backendReady={backendReady} />} />
        <Route path="/home" element={<Home />} />
        <Route path="*" element={<PageNotFound />} />
      </Routes>
    </main>
    <Footer />
  </>;
}

createRoot(document.getElementById("root")).render(
  <BrowserRouter><Platform /></BrowserRouter>
);
