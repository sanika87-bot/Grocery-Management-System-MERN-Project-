import { useState } from "react";

function AuthModal({
  type,
  onClose,
  onSwitchToLogin,
  onSwitchToRegister,
  onLogin,
  onRegister,
}) {
  // Hooks must always be called before any conditional return
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // If no modal type is provided, don't display anything
  if (!type) {
    return null;
  }

  const isLogin = type === "login";

  const handleSubmit = (e) => {
    e.preventDefault();

    const users = JSON.parse(
      localStorage.getItem("graco_users") || "[]"
    );

    // =====================================================
    // LOGIN
    // =====================================================

    if (isLogin) {
      const user = users.find(
        (u) =>
          u.email === email &&
          u.password === password
      );

      if (!user) {
        alert("Invalid email or password");
        return;
      }

      onLogin(user);
      return;
    }

    // =====================================================
    // REGISTER
    // =====================================================

    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    const existingUser = users.find(
      (u) => u.email === email
    );

    if (existingUser) {
      alert("Email already registered");
      return;
    }

    const newUser = {
      id: Date.now().toString(),
      name: name.trim(),
      email: email.trim(),
      password,
      createdAt: new Date().toISOString(),
    };

    const updatedUsers = [
      ...users,
      newUser,
    ];

    localStorage.setItem(
      "graco_users",
      JSON.stringify(updatedUsers)
    );

    onRegister(newUser);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">

      <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4 slide-in">

        {/* Header */}
        <div className="flex justify-between items-center mb-6">

          <h2 className="text-2xl font-bold text-gray-800">
            {isLogin
              ? "Welcome Back"
              : "Create Account"}
          </h2>

          <button
            type="button"
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <i className="fas fa-times"></i>
          </button>

        </div>

        <form onSubmit={handleSubmit}>

          {/* Full Name - Register Only */}
          {!isLogin && (
            <div className="mb-4">

              <label
                className="block text-gray-700 text-sm font-bold mb-2"
                htmlFor="register-name"
              >
                Full Name
              </label>

              <input
                id="register-name"
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={(e) =>
                  setName(e.target.value)
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                required
              />

            </div>
          )}

          {/* Email */}
          <div className="mb-4">

            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="auth-email"
            >
              Email
            </label>

            <input
              id="auth-email"
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
              required
            />

          </div>

          {/* Password */}
          <div className={isLogin ? "mb-6" : "mb-4"}>

            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="auth-password"
            >
              Password
            </label>

            <input
              id="auth-password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
              minLength={6}
              required
            />

          </div>

          {/* Confirm Password - Register Only */}
          {!isLogin && (
            <div className="mb-6">

              <label
                className="block text-gray-700 text-sm font-bold mb-2"
                htmlFor="register-confirm"
              >
                Confirm Password
              </label>

              <input
                id="register-confirm"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) =>
                  setConfirmPassword(e.target.value)
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                minLength={6}
                required
              />

            </div>
          )}

          {/* Login Options */}
          {isLogin && (
            <div className="flex items-center justify-between mb-6">

              <div className="flex items-center">

                <input
                  id="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded"
                />

                <label
                  htmlFor="remember-me"
                  className="ml-2 block text-sm text-gray-700"
                >
                  Remember me
                </label>

              </div>

              <button
                type="button"
                className="text-sm text-emerald-600 hover:text-emerald-500"
                onClick={() =>
                  alert(
                    "Password recovery will be available in a future version."
                  )
                }
              >
                Forgot password?
              </button>

            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full bg-emerald-600 text-white font-bold py-3 px-4 rounded-md hover:bg-emerald-700 transition duration-300 mb-4"
          >
            {isLogin
              ? "Sign In"
              : "Create Account"}
          </button>

          {/* Switch Login / Register */}
          <p className="text-center text-gray-600 text-sm">

            {isLogin ? (
              <>
                Don't have an account?{" "}

                <button
                  type="button"
                  onClick={onSwitchToRegister}
                  className="text-emerald-600 hover:text-emerald-500"
                >
                  Sign up
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}

                <button
                  type="button"
                  onClick={onSwitchToLogin}
                  className="text-emerald-600 hover:text-emerald-500"
                >
                  Sign in
                </button>
              </>
            )}

          </p>

        </form>

      </div>

    </div>
  );
}

export default AuthModal;