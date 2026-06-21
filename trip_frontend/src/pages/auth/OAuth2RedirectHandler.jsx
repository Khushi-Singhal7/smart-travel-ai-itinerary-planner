import React, { useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/authContext"; 

function OAuth2RedirectHandler() {
  const navigate = useNavigate();
  const {login} = useContext(AuthContext);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    const id = params.get("id");
    const email = params.get("email");
    const name = params.get("name");

    if (token) {
      const user = {
    id,
    email, 
    name
    };
    localStorage.setItem("token", token);
    login(user);

    setTimeout(() => navigate("/dashboard", { replace: true }), 0);

    } else {
      navigate("/login");
    }
  }, []);

  return <p>Logging you in...</p>;
}

export default OAuth2RedirectHandler;
