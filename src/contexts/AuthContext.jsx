// src/contexts/AuthContext.jsx

import React, { createContext, useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiService from '../services/apiService';

// 1. Cria o Contexto
const AuthContext = createContext();

// 2. Cria o Provedor (Provider)
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(false); // Para feedback no login
  const [error, setError] = useState(null); // Para feedback de erro
  const navigate = useNavigate();

  // Tenta carregar o usuário do localStorage ao iniciar (simula "lembrar-me")
  useEffect(() => {
    const storedUser = localStorage.getItem('sageUser');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
      setIsAuthenticated(true);
    }
  }, []);

  /**
   * Função de Login: Agora chama nossa API simulada
   */
  const login = async (username, role) => {
    setIsLoading(true);
    setError(null);
    try {
      // Chama a API simulada
      const userData = await apiService.login(username, role);
      
      // Salva o usuário no estado
      setUser(userData);
      setIsAuthenticated(true);
      
      // Salva no localStorage para persistir a sessão
      localStorage.setItem('sageUser', JSON.stringify(userData));
      
      // Redireciona para o dashboard
      navigate('/dashboard');

    } catch (err) {
      console.error("Erro de login:", err);
      setError(err.message || "Falha ao tentar entrar.");
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Função de Logout
   */
  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('sageUser');
    navigate('/');
  };

  // 3. Define o "valor" que o contexto fornecerá
  const value = {
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// 4. Cria o Hook customizado `useAuth`
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
};