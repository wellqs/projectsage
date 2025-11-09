// src/pages/Login.jsx

import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  Box, Button, Input, Select, VStack, Heading, Text,
  Alert, AlertIcon, InputGroup, InputRightElement, IconButton
} from '@chakra-ui/react';
import { Navigate } from 'react-router-dom';
import { FiEye, FiEyeOff } from 'react-icons/fi';

function Login() {
  const [username, setUsername] = useState('');
  const [role, setRole] = useState('aluno');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const auth = useAuth(); // <-- 2. 'auth' agora contém isLoading e error

  const handleSubmit = (e) => {
    e.preventDefault();

    if (username && password.length >= 6) {
      // 3. A lógica complexa foi movida para o AuthContext.
      // Esta chamada agora é 'async', mas não precisamos do 'await' aqui
      // pois o contexto cuidará do redirecionamento.
      auth.login(username, role);
    }
  };

  // Se o usuário já estiver autenticado, redireciona
  if (auth.isAuthenticated) {
    return <Navigate to="/dashboard" />;
  }

  // Formulário de login
  return (
    <Box
      display="flex"
      alignItems="center"
      justifyContent="center"
      height="100vh"
      bgGradient="linear(to-br, blue.50, gray.50)"
      px={4}
    >
      <VStack spacing={6} w="100%" maxW="480px">
        <VStack spacing={1}>
          <Heading size="xl" textAlign="center">BEM VINDO AO SAGE</Heading>
          <Text color="gray.600" textAlign="center">Sistema de Alerta e Gestão Escolar</Text>
        </VStack>

        <VStack
          as="form"
          onSubmit={handleSubmit}
          spacing={4}
          p={8}
          bg="white"
          borderRadius="md"
          boxShadow="lg"
          w="100%"
        >
          <Heading size="md" w="100%" textAlign="left">Entrar</Heading>

          {/* 4. MOSTRAR ERRO DE LOGIN */}
          {auth.error && (
            <Alert status="error" borderRadius="md" w="100%">
              <AlertIcon />
              {auth.error}
            </Alert>
          )}

          <Input
            placeholder="Nome de usuário"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            isDisabled={auth.isLoading}
            autoComplete="username"
            required
          />

          <InputGroup>
            <Input
              type={showPassword ? 'text' : 'password'}
              placeholder="Senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              isDisabled={auth.isLoading}
              autoComplete="current-password"
              minLength={6}
              required
            />
            <InputRightElement>
              <IconButton
                size="sm"
                variant="ghost"
                aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                icon={showPassword ? <FiEyeOff /> : <FiEye />}
                onClick={() => setShowPassword((v) => !v)}
                isDisabled={auth.isLoading}
              />
            </InputRightElement>
          </InputGroup>

          <Select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            isDisabled={auth.isLoading}
          >
            <option value="aluno">Sou Aluno</option>
            <option value="professor">Sou Professor</option>
            <option value="responsavel">Sou Responsável</option>
          </Select>

          {/* 5. MOSTRAR FEEDBACK NO BOTÃO */}
          <Button
            type="submit"
            colorScheme="blue"
            width="full"
            isLoading={auth.isLoading}
            loadingText="Entrando..."
            isDisabled={!username || password.length < 6}
          >
            Entrar
          </Button>

          <Text fontSize="sm" color="gray.500" textAlign="center" mt={2}>
            Login simulado para testes (os dados acima não são enviados para nenhum servidor).
          </Text>
        </VStack>
      </VStack>
    </Box>
  );
}

export default Login;
