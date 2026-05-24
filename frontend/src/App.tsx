import { Route, Routes } from "react-router-dom";
import PaymentForm from "./pages/PaymentForm";
import PaymentReturn from "./pages/PaymentReturn";

export default function App() {
  return (
    <div className="app">
      <header className="header">
        <h1>Chapa Pay</h1>
        <p>Testnet payment checkout</p>
      </header>
      <main className="main">
        <Routes>
          <Route path="/" element={<PaymentForm />} />
          <Route path="/payment/return" element={<PaymentReturn />} />
        </Routes>
      </main>
    </div>
  );
}
