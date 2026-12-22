import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import About from "./pages/About";
import Learn from "./pages/Learn";
import UrlCheck from "./pages/UrlCheck";
import EmailCheck from "./pages/EmailCheck";
import Inbox from "./pages/Inbox";
import GmailLogin from "./pages/GmailLogin";

function App() {
  return (
    <>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/learn" element={<Learn />} />
        <Route path="/url-check" element={<UrlCheck />} />
        <Route path="/email-check" element={<EmailCheck />} />
        <Route path="/gmail-login" element={<GmailLogin />} />
        <Route path="/inbox" element={<Inbox />} />
      </Routes>

      <Footer />
    </>
  );
}

export default App;