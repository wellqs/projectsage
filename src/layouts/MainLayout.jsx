import React from 'react';
import { Box, Flex, Text, Button, VStack, Link as ChakraLink, Heading } from '@chakra-ui/react';
import { Link as RouterLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { FiHome, FiUsers, FiBookOpen } from 'react-icons/fi';

// --- Componentes do Menu Lateral
const Sidebar = () => {
  const auth = useAuth();
  const location = useLocation();
  
  return (
    <Box
      as="nav"
      w="250px" // Largura fixa
      bgGradient="linear(to-b, blue.700, purple.700)"
      color="white"
      h="100vh" // Altura total
      p={4}
      pos="fixed" // Fixo na lateral
      left={0}
      top={0}
    >
      <Heading size="md" mb={8} textAlign="center">SAGE</Heading>
      
      <VStack align="stretch" spacing={3}>
        <NavItem icon={FiHome} to="/dashboard">Dashboard</NavItem>
        
        {/* Usamos lógica condicional para mostrar links baseados no papel */}
        
        {auth.user?.role === 'professor' && (
          <>
            <NavItem icon={FiUsers} to="/turmas">Minhas Turmas</NavItem>
            <NavItem icon={FiBookOpen} to="/notas">Lançar Notas</NavItem>
          </>
        )}
        
        {auth.user?.role === 'aluno' && (
          <NavItem icon={FiBookOpen} to="/boletim">Meu Boletim</NavItem>
        )}
        
        {auth.user?.role === 'responsavel' && (
          <NavItem icon={FiBookOpen} to="/boletim-aluno">Ver Boletim</NavItem>
        )}
      </VStack>
    </Box>
  );
};

//Componente de Item de Navegação
const NavItem = ({ icon, to, children }) => {
  if (to === '/notas') return null; // ocultar item obsoleto
  const IconComponent = icon;
  const location = useLocation();
  const active = location.pathname.startsWith(to);
  return (
    // Usamos o Link do Chakra (para estilo)
    <ChakraLink
      as={RouterLink}
      to={to}
      display="flex"
      alignItems="center"
      p={3}
      borderRadius="md"
      bg={active ? 'whiteAlpha.200' : 'transparent'}
      _hover={{ bg: 'whiteAlpha.200', textDecor: 'none' }}
      _focus={{ boxShadow: 'none' }}
      transition="background 0.2s"
    >
      {IconComponent && <IconComponent style={{ marginRight: '12px' }} />}
      <Text>{children}</Text>
    </ChakraLink>
  );
};

// --- Componente do Cabeçalho
const Header = () => {
  const { user, logout } = useAuth();
  
  // Mapeia os papéis
  const roleNames = {
    professor: 'Professor(a)',
    aluno: 'Aluno(a)',
    responsavel: 'Responsável'
  };

  return (
    <Flex
      as="header"
      w="full"
      p={4}
      bg="white"
      boxShadow="sm"
      justify="flex-end" // Alinha itens à direita
      align="center"
    >
      <Box textAlign="right" mr={4}>
        <Text fontWeight="bold">{user?.name}</Text>
        <Text fontSize="sm" color="gray.500">{roleNames[user?.role]}</Text>
      </Box>
      <Button colorScheme="blue" size="sm" onClick={logout}>
        Sair
      </Button>
    </Flex>
  );
};


//Layout Principal
const MainLayout = () => {
  return (
    <Flex>
      {/* 1. O Menu Lateral Fixo */}
      <Sidebar />
      
      {/* 2. O Conteúdo Principal (à direita do menu) */}
      <Box 
        ml="250px" // "Empurra" o conteúdo para depois do menu
        w="calc(100% - 250px)" // Ocupa o resto da largura
        minH="100vh" 
        bg="gray.50"
      >
        {/* 2a. O Cabeçalho */}
        <Header />
        
        {/* 2b. Onde as nossas páginas (Dashboard, Turmas, etc.) serão renderizadas */}
        <Box as="main" p={6}>
          <Outlet />
        </Box>
      </Box>
    </Flex>
  );
};

export default MainLayout;
