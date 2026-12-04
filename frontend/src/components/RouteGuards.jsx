/**
 * Gardes de navigation : elles choisissent d'afficher la page demandée ou de
 * rediriger, selon que l'utilisateur est connecté ou non.
 */
import React from "react";
import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";
import styled from "styled-components";
import { selectSessionStatus } from "../store/sessionSlice";

/** Écran affiché pendant la vérification de la session, au chargement du site. */
function SessionLoader() {
  return <Loader role="status">Chargement...</Loader>;
}

/** Pages réservées aux utilisateurs connectés (fil, profil, tendances). */
export function ProtectedRoute() {
  const status = useSelector(selectSessionStatus);
  if (status === "checking") return <SessionLoader />;
  return status === "authenticated" ? <Outlet /> : <Navigate to="/login" replace />;
}

/** Pages de connexion et d'inscription : inutiles si l'on est déjà connecté. */
export function GuestRoute() {
  const status = useSelector(selectSessionStatus);
  if (status === "checking") return <SessionLoader />;
  return status === "authenticated" ? <Navigate to="/feed" replace /> : <Outlet />;
}

const Loader = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100vh;
  color: #00698f;
  font-family: "Inter", sans-serif;
  font-weight: 600;
`;
