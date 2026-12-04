import React, { useState } from "react";
import styled from "styled-components";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { register } from "../store/sessionSlice";

const PASSWORD_RULES = "8 caractères minimum, dont une majuscule, une minuscule et un chiffre.";

/** Formulaire d'inscription (page /register). Après l'inscription, l'utilisateur est connecté. */
const FormRegister = () => {
  const [email, setEmail] = useState("");
  const [pseudo, setPseudo] = useState("");
  const [password, setPassword] = useState("");
  const [controlPassword, setControlPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setFieldErrors({});

    if (password !== controlPassword) {
      setFieldErrors({ controlPassword: "Les mots de passe ne correspondent pas." });
      return;
    }

    setIsSubmitting(true);
    try {
      await dispatch(register({ email, pseudo, password })).unwrap();
      navigate("/feed");
    } catch (error) {
      // L'API indique quel champ pose problème (ex. pseudo déjà pris, mot de passe trop faible).
      setFieldErrors(error.fieldErrors || {});
      if (!error.fieldErrors || Object.keys(error.fieldErrors).length === 0) {
        setErrorMessage(error.message);
      }
      setIsSubmitting(false);
    }
  };

  /** Message d'erreur sous un champ, relié au champ pour les lecteurs d'écran. */
  const fieldError = (name) =>
    fieldErrors[name] && (
      <p className="field-error" id={`${name}-error`} role="alert">
        {fieldErrors[name]}
      </p>
    );

  return (
    <StyledWrapper>
      <div className="form-container">
        <p className="title">Créer un compte</p>
        {errorMessage && (
          <p className="error-message" role="alert">
            {errorMessage}
          </p>
        )}

        <form className="form" onSubmit={handleRegister}>
          <div className="input-group">
            <label htmlFor="email">E-mail</label>
            <input
              type="email"
              id="email"
              autoComplete="email"
              placeholder="Entrez votre email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-describedby="email-error"
              required
            />
            {fieldError("email")}
          </div>

          <div className="input-group">
            <label htmlFor="pseudo">Pseudo</label>
            <input
              type="text"
              id="pseudo"
              autoComplete="username"
              placeholder="3 à 20 caractères, sans espace"
              value={pseudo}
              onChange={(e) => setPseudo(e.target.value)}
              aria-describedby="pseudo-error"
              required
            />
            {fieldError("pseudo")}
          </div>

          <div className="input-group">
            <label htmlFor="password">Mot de passe</label>
            <input
              type="password"
              id="password"
              autoComplete="new-password"
              placeholder="Entrez votre mot de passe"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-describedby="password-help password-error"
              required
            />
            <p className="field-help" id="password-help">{PASSWORD_RULES}</p>
            {fieldError("password")}
          </div>

          <div className="input-group">
            <label htmlFor="password-conf">Confirmer le mot de passe</label>
            <input
              type="password"
              id="password-conf"
              autoComplete="new-password"
              placeholder="Confirmez votre mot de passe"
              value={controlPassword}
              onChange={(e) => setControlPassword(e.target.value)}
              aria-describedby="controlPassword-error"
              required
            />
            {fieldError("controlPassword")}
          </div>

          <button className="sign" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Création..." : "Créer un compte"}
          </button>
        </form>

        <p className="signup">
          Vous possédez un compte ?{" "}
          <Link to="/login" className="link">
            S'identifier
          </Link>
        </p>
      </div>
    </StyledWrapper>
  );
};

const StyledWrapper = styled.div`
  .form-container {
    position: absolute;
    top: 30%;
    left: 50%;  /* Centrage horizontal */
    max-width: 100%;
    margin: 0 auto;
    padding: 1.5rem;
    background-color: #f7f7f7;
    border-radius: 0.75rem;
    color: #333;
    width: 100%;
    max-width: 400px;
    box-sizing: border-box;
  }

  .title {
    text-align: center;
    font-size: 1.5rem;
    line-height: 2rem;
    font-weight: 700;
    color: #00698f;
  }

  .form {
    margin-top: 1.5rem;
  }

  .input-group {
    margin-top: 0.25rem;
    font-size: 0.875rem;
    line-height: 1.25rem;
  }

  .input-group label {
    display: block;
    color: #666;
    margin-bottom: 4px;
  }

  .input-group input {
    width: 100%;
    border-radius: 0.375rem;
    border: 1px solid #ccc;
    outline: 0;
    background-color: #f7f7f7;
    padding: 0.75rem 1rem;
    color: #333;
  }

  .input-group input:focus {
    border-color: #00698f;
  }

  .sign {
    display: block;
    width: 100%;
    background-color: #00698f;
    padding: 0.75rem;
    text-align: center;
    color: #fff;
    border: none;
    border-radius: 0.375rem;
    font-weight: 600;
    margin-top: 20px;
  }

  .field-help {
    margin-top: 4px;
    font-size: 0.75rem;
    color: #888;
  }

  .field-error,
  .error-message {
    margin-top: 4px;
    font-size: 0.8rem;
    color: #c62828;
  }

  .error-message {
    margin-top: 10px;
    text-align: center;
  }

  .signup {
    text-align: center;
    font-size: 0.75rem;
    line-height: 1rem;
    color: #666;
    margin-top: 1rem;
  }

  .signup .link {
    color: #00698f;
    text-decoration: none;
  }

  .signup .link:hover {
    text-decoration: underline;
  }

  @media (max-width: 768px) {
    .form-container {
      top: 50%;  /* Ajuste la position verticale pour les petits écrans */
      transform: translate(-50%, -50%);  /* Centrage horizontal et vertical */
    }

    .title {
      font-size: 1.25rem;
    }

    .input-group input {
      padding: 0.75rem;
    }

    .sign {
      padding: 0.75rem;
      font-size: 1rem;
    }


    .signup {
      font-size: 0.7rem;
    }
  }

  @media (max-width: 480px) {
    .form-container {
      width: 90%;  /* Réduire la largeur à 90% sur les très petits écrans */
    }

    .title {
      font-size: 1.1rem;
    }

    .input-group input {
      padding: 0.75rem;
    }

    .sign {
      padding: 0.75rem;
      font-size: 1rem;
    }


    .signup {
      font-size: 0.7rem;
    }
  }
`;

export default FormRegister;
