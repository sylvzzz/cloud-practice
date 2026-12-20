import { createRoot } from "react-dom/client";
import { BrowserRouter,Route,Routes } from "react-router-dom";
import App from "./components/layout/App";
import "./style.css";
import "./study.css";
createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <Routes>
      <Route path="/:page?" element={<App />} />
    </Routes>
  </BrowserRouter>,
);
