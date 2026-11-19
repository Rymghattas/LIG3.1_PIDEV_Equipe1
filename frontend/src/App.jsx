
import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar/NavBar";
import Footer from "./components/Footer/Footer";

import Home from "./pages/Home/Home";
import Offers from "./pages/offers";
import OfferDetails from "./pages/OffersDetails";
import Apply from "./pages/Apply/Apply";
import Developers from "./pages/Developers";
import NotFound from "./pages/NotFound";

import "./App.css";
import "./pages/pages.css";

function App() {
  return (
    <>
      <Navbar />

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/offers" element={<Offers />} />
          <Route path="/offers/:id" element={<OfferDetails />} />
          <Route path="/apply/:id" element={<Apply />} />
          <Route path="/developers" element={<Developers />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <Footer />
    </>
  );
}

export default App;
