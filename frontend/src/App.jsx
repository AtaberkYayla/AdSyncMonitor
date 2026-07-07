import "./App.css";
import { Navigate, Route, Routes } from "react-router-dom";
import ADUsersPage from "./Pages/ADUsersPage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/adusers/1" replace />} />
      <Route path="/adusers" element={<Navigate to="/adusers/1" replace />} />
      <Route path="/adusers/:page" element={<ADUsersPage />} />
    </Routes>
  );
}

export default App;
