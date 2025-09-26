import { createContext, useContext, useState, useEffect } from "react";

// ✅ Create context
const UserContext = createContext();

// ✅ Provider component
export function UserProvider({ children }) {
  const [user, setUser] = useState(null);

  // 🔄 On first load, check localStorage for user
  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  return (
    <UserContext.Provider value={{ user, setUser }}>
      {children}
    </UserContext.Provider>
  );
}

// ✅ Custom hook
export function useUser() {
  return useContext(UserContext);
}
