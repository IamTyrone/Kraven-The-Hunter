import { Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Navbar from "./components/Navbar";
import Landing from "./components/Landing";
import Scanner from "./components/Scanner";
import ReportingForm from "./components/ReportingForm";
import Warning from "./components/Warning";

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/scan" element={<Scanner />} />
          <Route path="/report" element={<ReportingForm />} />
          <Route path="/warning" element={<Warning />} />
        </Routes>
      </main>
      <ToastContainer position="bottom-right" theme="dark" hideProgressBar={false} closeButton={false} />
    </div>
  );
}
