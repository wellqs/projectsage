// 1. IMPORTAÇÕES: 'Flex' foi ADICIONADO à lista de importação do Chakra
import React, { useState, useEffect, useRef } from 'react';
import {
  Box, Heading, SimpleGrid, Card, CardHeader, CardBody, Text,
  Spinner, Alert, AlertIcon, Flex, Input, Button, IconButton, HStack,
  useDisclosure, useToast, FormControl, FormLabel,
  Modal, ModalOverlay, ModalContent, ModalHeader, ModalCloseButton, ModalBody, ModalFooter,
  Menu, MenuButton, MenuList, MenuItem,
  AlertDialog, AlertDialogOverlay, AlertDialogContent, AlertDialogHeader, AlertDialogBody, AlertDialogFooter 
} from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import { FiPlus, FiMoreVertical, FiEdit2, FiTrash2, FiExternalLink } from 'react-icons/fi';
import api from '../services/apiService';

function MinhasTurmas() {
  const [turmas, setTurmas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filtro, setFiltro] = useState('');
  const toast = useToast();
  const modal = useDisclosure();
  const alertDlg = useDisclosure();
  const cancelRef = useRef();
  const [editingTurma, setEditingTurma] = useState(null);
  const [form, setForm] = useState({ nome: '', disciplina: '', periodo: '' });

  const fetchTurmas = async () => {
    try {
      setLoading(true);
      setError(null);
      const dadosSimulados = await api.getTurmas();
      setTurmas(dadosSimulados);
    } catch (err) {
      console.error("Erro ao buscar turmas:", err);
      setError("Não foi possível carregar as turmas. Tente novamente mais tarde.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTurmas();
  }, []);

  const openNew = () => {
    setEditingTurma(null);
    setForm({ nome: '', disciplina: '', periodo: '' });
    modal.onOpen();
  };

  const openEdit = (turma) => {
    setEditingTurma(turma);
    setForm({ nome: turma.nome, disciplina: turma.disciplina, periodo: turma.periodo });
    modal.onOpen();
  };

  const submitForm = async () => {
    try {
      const payload = { ...form };
      if (editingTurma) {
        await api.updateTurma(editingTurma.id, payload);
        toast({ title: 'Turma atualizada', status: 'success', duration: 2500, isClosable: true });
      } else {
        await api.createTurma(payload);
        toast({ title: 'Turma criada', status: 'success', duration: 2500, isClosable: true });
      }
      modal.onClose();
      fetchTurmas();
    } catch (err) {
      toast({ title: 'Erro', description: err.message || 'Falha ao salvar turma', status: 'error', duration: 4000, isClosable: true });
    }
  };

  const [turmaToDelete, setTurmaToDelete] = useState(null);
  const openDelete = (turma) => {
    setTurmaToDelete(turma);
    alertDlg.onOpen();
  };
  const confirmDelete = async () => {
    try {
      await api.deleteTurma(turmaToDelete.id);
      toast({ title: 'Turma excluída', status: 'success', duration: 2500, isClosable: true });
      alertDlg.onClose();
      setTurmaToDelete(null);
      fetchTurmas();
    } catch (err) {
      toast({ title: 'Erro', description: err.message || 'Falha ao excluir turma', status: 'error', duration: 4000, isClosable: true });
    }
  };

  // RENDERIZAÇÃO CONDICIONAL: 'Loading'
  if (loading) {
    return (
      // Agora o <Flex> está definido e vai funcionar
      <Flex justify="center" align="center" h="50vh">
        <Spinner size="xl" />
      </Flex>
    );
  }

  // RENDERIZAÇÃO CONDICIONAL: 'Error'
  if (error) {
    return (
      <Box>
        <Alert status="error" borderRadius="md" mb={4}>
          <AlertIcon />
          {error}
        </Alert>
        <Button onClick={fetchTurmas} colorScheme="blue">Tentar novamente</Button>
      </Box>
    );
  }

  // Filtragem simples por nome, disciplina e período
  const turmasFiltradas = turmas.filter(t => {
    const q = filtro.toLowerCase();
    return (
      t.nome.toLowerCase().includes(q) ||
      t.disciplina.toLowerCase().includes(q) ||
      t.periodo.toLowerCase().includes(q)
    );
  });

  // RENDERIZAÇÃO DE SUCESSO
  return (
    <Box>
      <Heading as="h1" size="lg" mb={6}>
        Minhas Turmas
      </Heading>
      <HStack justify="space-between" mb={3}>
        <Text color="gray.600">Gerencie suas turmas</Text>
        <Button leftIcon={<FiPlus />} colorScheme="blue" onClick={openNew}>Nova Turma</Button>
      </HStack>
      <Box mb={4}>
        <Input
          placeholder="Filtrar por nome, disciplina ou período"
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
          maxW="400px"
        />
      </Box>
      
      {turmasFiltradas.length === 0 ? (
        <Text color="gray.500">Nenhuma turma encontrada.</Text>
      ) : (
        <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
          {turmasFiltradas.map((turma) => (
            <Card key={turma.id} _hover={{ transform: 'translateY(-4px)', shadow: 'lg' }} transition="all 0.2s">
              <CardHeader bg="blue.500" color="white" borderTopRadius="md" display="flex" alignItems="center" justifyContent="space-between">
                <Heading size="md">{turma.nome}</Heading>
                <Menu>
                  <MenuButton as={IconButton} icon={<FiMoreVertical />} variant="ghost" color="white" onClick={(e)=>{e.stopPropagation(); e.preventDefault();}} />
                  <MenuList>
                    <MenuItem icon={<FiEdit2 />} onClick={() => openEdit(turma)}>Editar</MenuItem>
                    <MenuItem icon={<FiTrash2 />} onClick={() => openDelete(turma)} color="red.500">Excluir</MenuItem>
                  </MenuList>
                </Menu>
              </CardHeader>
              <CardBody>
                <Text fontWeight="bold" fontSize="lg">{turma.disciplina}</Text>
                <Text color="gray.600">{turma.periodo}</Text>
                <Text mt={2} color="gray.500">{turma.alunos.length} alunos</Text>
                <Button as={RouterLink} to={`/turmas/${turma.id}`} rightIcon={<FiExternalLink />} mt={4} colorScheme="blue" variant="outline">
                  Abrir turma
                </Button>
              </CardBody>
            </Card>
          ))}
        </SimpleGrid>
      )}
    
      {/* Modal Criar/Editar Turma */}
      <Modal isOpen={modal.isOpen} onClose={modal.onClose} isCentered>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>{editingTurma ? 'Editar Turma' : 'Nova Turma'}</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <FormControl mb={3} isRequired>
              <FormLabel>Nome</FormLabel>
              <Input value={form.nome} onChange={(e)=> setForm(f => ({...f, nome: e.target.value}))} />
            </FormControl>
            <FormControl mb={3} isRequired>
              <FormLabel>Disciplina</FormLabel>
              <Input value={form.disciplina} onChange={(e)=> setForm(f => ({...f, disciplina: e.target.value}))} />
            </FormControl>
            <FormControl mb={1} isRequired>
              <FormLabel>Período</FormLabel>
              <Input value={form.periodo} onChange={(e)=> setForm(f => ({...f, periodo: e.target.value}))} />
            </FormControl>
          </ModalBody>
          <ModalFooter>
            <Button mr={3} onClick={modal.onClose}>Cancelar</Button>
            <Button colorScheme="blue" onClick={submitForm}>{editingTurma ? 'Salvar' : 'Criar'}</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Diálogo Confirmar Exclusão */}
      <AlertDialog isOpen={alertDlg.isOpen} leastDestructiveRef={cancelRef} onClose={alertDlg.onClose} isCentered>
        <AlertDialogOverlay>
          <AlertDialogContent>
            <AlertDialogHeader>Excluir turma</AlertDialogHeader>
            <AlertDialogBody>
              Tem certeza que deseja excluir a turma "{turmaToDelete?.nome}"?
              Esta ação não pode ser desfeita.
            </AlertDialogBody>
            <AlertDialogFooter>
              <Button ref={cancelRef} onClick={alertDlg.onClose}>Cancelar</Button>
              <Button colorScheme="red" onClick={confirmDelete} ml={3}>Excluir</Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </Box>
  );
}

export default MinhasTurmas;
