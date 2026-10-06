import { useState } from "react";
import Home from "./pages/Home";
import AuthModal from "./components/AuthModal";
import GroceryApp from "./components/GroceryApp";

function App() {
  const [authModal, setAuthModal] = useState(null);

  const [currentUser, setCurrentUser] = useState(() => {
    const savedUser = localStorage.getItem("graco_currentUser");

    return savedUser ? JSON.parse(savedUser) : null;
  });

  const openLogin = () => {
    setAuthModal("login");
  };

  const openRegister = () => {
    setAuthModal("register");
  };

  const closeAuth = () => {
    setAuthModal(null);
  };

  const handleLogin = (user) => {
    setCurrentUser(user);
    localStorage.setItem("graco_currentUser", JSON.stringify(user));
    setAuthModal(null);
  };

  const handleRegister = (user) => {
    setCurrentUser(user);
    localStorage.setItem("graco_currentUser", JSON.stringify(user));
    setAuthModal(null);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("graco_currentUser");
  };

  const handleDemo = () => {
    alert("Demo module will be connected next.");
  };

  if (currentUser) {
    return (
      <GroceryApp
        user={currentUser}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <>
      <Home
        onLogin={openLogin}
        onRegister={openRegister}
        onDemo={handleDemo}
      />

      <AuthModal
        type={authModal}
        onClose={closeAuth}
        onSwitchToLogin={openLogin}
        onSwitchToRegister={openRegister}
        onLogin={handleLogin}
        onRegister={handleRegister}
      />
    </>
  );
}

export default App;