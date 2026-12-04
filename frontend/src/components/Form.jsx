import React, { useState } from 'react';
import styled from 'styled-components';
import { useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { login } from '../store/sessionSlice';

/** Formulaire de connexion (page /login). */
const Form = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setIsSubmitting(true);
    try {
      // unwrap() renvoie le résultat, ou lève l'erreur si la connexion est refusée.
      await dispatch(login({ email, password })).unwrap();
      navigate('/feed');
    } catch (message) {
      setErrorMessage(message);
      setIsSubmitting(false);
    }
  };

  return (
    <StyledWrapper>
      <div className="form-container">
        <p className="title">S'identifier</p>
        <form className="form" onSubmit={handleSubmit} noValidate>
          <div className="input-group">
            <label htmlFor="email">E-mail</label>
            <input
              type="email"
              name="email"
              id="email"
              autoComplete="email"
              placeholder="Entrez votre email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="input-group">
            <label htmlFor="password">Mot de passe</label>
            <input
              type="password"
              name="password"
              id="password"
              autoComplete="current-password"
              placeholder="Entrez votre mot de passe"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button className="sign" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Connexion...' : 'Se connecter'}
          </button>

          {errorMessage && (
            <p className="error-message" role="alert">
              {errorMessage}
            </p>
          )}
        </form>

        <p className="signup">
          Vous ne possédez pas de compte ?
          <Link to="/register" className="link">Créer un compte</Link>
        </p>
      </div>
    </StyledWrapper>
  );
};

const StyledWrapper = styled.div`
  .form-container {
    position: absolute;
    bottom: 230px;
    right: 500px;
    height: 380px; /* sans le bouton Google (ajouté plus tard) */
    width: 380px;
    border-radius: 0.75rem;
    background-color: #f7f7f7;
    padding: 2rem;
    color: #333;
    transition: all 0.3s ease-in-out;
  }

  .title {
    text-align: center;
    font-size: 1.5rem;
    font-weight: 700;
    color: #00698f;
  }

  .form {
    margin-top: 1.5rem;
  }

  .input-group {
    margin-top: 0.75rem;
    font-size: 0.875rem;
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
    background-color: #f7f7f7;
    padding: 0.75rem 1rem;
    color: #333;
    outline: none;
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

  .social-message {
    display: flex;
    align-items: center;
    padding-top: 1rem;
  }

  .line {
    height: 1px;
    flex: 1;
    background-color: #ccc;
  }

  .social-message .message {
    padding: 0 0.75rem;
    font-size: 0.875rem;
    color: #666;
  }

  .signup {
    position: absolute;
    bottom: 20px;
    right: 75px;
    font-size: 0.75rem;
    color: #666;
  }

  .signup .link {
    margin-left: 5px;
    color: #00698f;
    text-decoration: none;
  }

  .signup .link:hover {
    text-decoration: underline;
  }

  .error-message {
    margin-top: 10px;
    color: red;
    font-size: 0.875rem;
    text-align: center;
  }


  @media screen and (max-width: 768px) {
    .form-container {
      position: static;
      margin: 100px auto 40px;
      width: 90%;
      max-width: 400px;
      bottom: unset;
      right: unset;
    }

    .signup {
      position: static;
      text-align: center;
      margin-top: 20px;
    }
  }

  @media screen and (max-width: 480px) {
    .form-container {
      padding: 1.5rem;
    }

    .title {
      font-size: 1.25rem;
    }

    .sign {
      font-size: 0.9rem;
    }
  }
`;


export default Form;