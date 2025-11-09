// src/pages/DetalhesTurma.jsx

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Heading, Text, Table, Thead, Tbody, Tr, Th, Td, Input,
  TableContainer, IconButton, Button, Flex, Stat, StatNumber, StatHelpText,
  Spinner, Alert, AlertIcon, HStack,
  useToast, useDisclosure, Modal, ModalOverlay, ModalContent, ModalHeader,
  ModalCloseButton, ModalBody, ModalFooter, FormControl, FormLabel
} from '@chakra-ui/react';
import { FiUserPlus, FiEdit2, FiTrash2, FiCheck, FiX } from 'react-icons/fi';
import { FiArrowLeft } from 'react-icons/fi';
import apiService from '../services/apiService'; // <-- 2. IMPORTAR O NOSSO SERVIÇO

function DetalhesTurma() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast(); // <-- 3. Inicializar o toast

  // Estados de dados
  const [turma, setTurma] = useState(null);
  const [alunos, setAlunos] = useState([]);
  const [alunosOriginais, setAlunosOriginais] = useState([]);
  const [ordenarPor, setOrdenarPor] = useState('nome'); // nome | media | freq
  
  // Estados de UI
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSaving, setIsSaving] = useState(false); // <-- 4. ESTADO DE SALVAMENTO
  const alunosModal = useDisclosure();
  const [newAlunoName, setNewAlunoName] = useState('');
  const [editingAlunoId, setEditingAlunoId] = useState(null);
  const [editingAlunoName, setEditingAlunoName] = useState('');

  // EFEITO: Buscar os dados da turma
  useEffect(() => {
    const fetchDetalhesTurma = async () => {
      try {
        setLoading(true);
        setError(null);

        // 5. USA O SERVIÇO DE API SIMULADO
        const turmaEncontrada = await apiService.getDetalhesTurma(id);

        setTurma(turmaEncontrada);
        setAlunos(turmaEncontrada.alunos);
        setAlunosOriginais(turmaEncontrada.alunos);
      } catch (err) {
        console.error("Erro ao buscar detalhes da turma:", err);
        setError(err.message || "Não foi possível carregar os detalhes da turma.");
      } finally {
        setLoading(false);
      }
    };

    fetchDetalhesTurma();
  }, [id]); // Dependência [id] está correta

  // --- Funções de Handler (sem alterações) ---
  const clamp = (val, min, max) => {
    if (Number.isNaN(val)) return min;
    return Math.min(Math.max(val, min), max);
  };

  const handleNotaChange = (alunoId, bimestre, valor) => {
    const parsed = valor === '' ? 0 : parseFloat(valor);
    const novoValor = clamp(parsed, 0, 10);
    setAlunos(alunosAtuais =>
      alunosAtuais.map(aluno =>
        aluno.id === alunoId ? { ...aluno, [bimestre]: novoValor } : aluno
      )
    );
  };
  
  const handleFrequenciaChange = (alunoId, valor) => {
    const parsed = valor === '' ? 0 : parseInt(valor, 10);
    const novoValor = clamp(parsed, 0, 100);
    setAlunos(alunosAtuais =>
      alunosAtuais.map(aluno =>
        aluno.id === alunoId ? { ...aluno, freq: novoValor } : aluno
      )
    );
  };
  
  const calcularMedia = (aluno) => {
    const media = (aluno.b1 + aluno.b2 + aluno.b3 + aluno.b4) / 4;
    return media.toFixed(1);
  };
  // --- Fim das Funções de Handler ---

  
  // 6. NOVA FUNÇÃO: Salvar alterações
  const handleSaveChanges = async () => {
    setIsSaving(true);
    try {
      // Prepara os dados para enviar (apenas o necessário)
      const payload = alunos.map(a => ({
        id: a.id,
        b1: a.b1,
        b2: a.b2,
        b3: a.b3,
        b4: a.b4,
        freq: a.freq
      }));
      
      // Chama a API simulada
      const response = await apiService.saveTurmaNotas(id, payload);

      // Feedback de sucesso
      toast({
        title: "Sucesso!",
        description: response.message,
        status: "success",
        duration: 3000,
        isClosable: true,
      });
      setAlunosOriginais(alunos);

    } catch (err) {
      // Feedback de erro
      toast({
        title: "Erro ao Salvar",
        description: err.message || "Tente novamente mais tarde.",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelar = () => {
    setAlunos(alunosOriginais);
  };

  const isDirty = JSON.stringify(alunos) !== JSON.stringify(alunosOriginais);

  const alunosComMedia = alunos.map(a => ({
    ...a,
    media: parseFloat(((a.b1 + a.b2 + a.b3 + a.b4) / 4).toFixed(1)),
  }));

  const alunosOrdenados = [...alunosComMedia].sort((a, b) => {
    if (ordenarPor === 'nome') return a.nome.localeCompare(b.nome);
    if (ordenarPor === 'media') return b.media - a.media;
    if (ordenarPor === 'freq') return b.freq - a.freq;
    return 0;
  });

  const mediaDaTurma = alunosComMedia.length
    ? (alunosComMedia.reduce((acc, a) => acc + a.media, 0) / alunosComMedia.length).toFixed(1)
    : '0.0';
  const freqMediaTurma = alunos.length
    ? Math.round(alunos.reduce((acc, a) => acc + a.freq, 0) / alunos.length)
    : 0;

  const exportarCSV = () => {
    const header = ['Aluno','B1','B2','B3','B4','Media','Frequencia'];
    const rows = alunosComMedia.map(a => [a.nome, a.b1, a.b2, a.b3, a.b4, a.media, a.freq]);
    const csv = [header, ...rows].map(r => r.join(';')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${turma?.nome || 'turma'}_notas.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };


  // RENDERIZAÇÃO CONDICIONAL: 'Loading'
  if (loading) {
    return (
      <Flex justify="center" align="center" h="50vh">
        <Spinner size="xl" />
      </Flex>
    );
  }

  // RENDERIZAÇÃO CONDICIONAL: 'Error'
  if (error) {
    return (
      <Alert status="error" borderRadius="md">
        <AlertIcon />
        {error}
      </Alert>
    );
  }

  // RENDERIZAÇÃO DE SUCESSO
  return (
    <Box>
      <Flex align="center" mb={6} justify="space-between" wrap="wrap" gap={4}>
        <Flex align="center">
          <IconButton
            icon={<FiArrowLeft />}
            aria-label="Voltar para turmas"
            onClick={() => navigate('/turmas')}
            mr={4}
          />
          <Box>
            <Heading as="h1" size="lg">{turma.nome}</Heading>
            <Text fontSize="xl" color="gray.600">{turma.disciplina}</Text>
          </Box>
        </Flex>
        <HStack spacing={6}>
          <Stat>
            <StatNumber>Média da turma: {mediaDaTurma}</StatNumber>
            <StatHelpText>Notas 0–10</StatHelpText>
          </Stat>
          <Stat>
            <StatNumber>Frequência média: {freqMediaTurma}%</StatNumber>
            <StatHelpText>0–100%</StatHelpText>
          </Stat>
          <Button leftIcon={<FiUserPlus />} onClick={alunosModal.onOpen}>
            Gerenciar Alunos
          </Button>
        </HStack>
      </Flex>
      
      <TableContainer bg="white" borderRadius="md" shadow="md">
        <Table variant="striped">
          {/* ... (Thead, sem alterações) ... */}
          <Thead bg="gray.100">
            <Tr>
              <Th>Aluno</Th>
              <Th isNumeric>Bimestre 1</Th>
              <Th isNumeric>Bimestre 2</Th>
              <Th isNumeric>Bimestre 3</Th>
              <Th isNumeric>Bimestre 4</Th>
              <Th isNumeric>Média Final</Th>
              <Th isNumeric>Frequência (%)</Th>
            </Tr>
          </Thead>
          
          <Tbody>
            {alunosOrdenados.map((aluno) => (
              <Tr key={aluno.id}>
                <Td>{aluno.nome}</Td>
                {/* ... (Inputs de notas, média e frequência, sem alterações) ... */}
                <Td isNumeric>
                  <Input
                    type="number"
                    step="0.1"
                    min={0}
                    max={10}
                    value={aluno.b1}
                    onChange={(e) => handleNotaChange(aluno.id, 'b1', e.target.value)}
                    maxW="70px"
                  />
                </Td>
                <Td isNumeric>
                  <Input
                    type="number"
                    step="0.1"
                    min={0}
                    max={10}
                    value={aluno.b2}
                    onChange={(e) => handleNotaChange(aluno.id, 'b2', e.target.value)}
                    maxW="70px"
                  />
                </Td>
                <Td isNumeric>
                  <Input
                    type="number"
                    step="0.1"
                    min={0}
                    max={10}
                    value={aluno.b3}
                    onChange={(e) => handleNotaChange(aluno.id, 'b3', e.target.value)}
                    maxW="70px"
                  />
                </Td>
                <Td isNumeric>
                  <Input
                    type="number"
                    step="0.1"
                    min={0}
                    max={10}
                    value={aluno.b4}
                    onChange={(e) => handleNotaChange(aluno.id, 'b4', e.target.value)}
                    maxW="70px"
                  />
                </Td>
                <Td isNumeric>
                  <Stat>
                    <StatNumber color={aluno.media < 6 ? 'red.500' : 'inherit'}>
                      {calcularMedia(aluno)}
                    </StatNumber>
                  </Stat>
                </Td>
                <Td isNumeric>
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    value={aluno.freq}
                    onChange={(e) => handleFrequenciaChange(aluno.id, e.target.value)}
                    maxW="80px"
                  />
                </Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      </TableContainer>
      
      <HStack mt={6} spacing={4}>
        <Button
          colorScheme="blue"
          onClick={handleSaveChanges}
          isLoading={isSaving}
          loadingText="Salvando..."
          isDisabled={!isDirty}
        >
          Salvar Alterações
        </Button>
        <Button onClick={handleCancelar} isDisabled={!isDirty}>Cancelar</Button>
        <Button onClick={exportarCSV} variant="outline">Exportar CSV</Button>
        <Button
          variant="outline"
          onClick={() => setOrdenarPor(ordenarPor === 'nome' ? 'media' : ordenarPor === 'media' ? 'freq' : 'nome')}
          title="Alternar ordenação: nome → média → frequência"
        >
          Ordenar por: {ordenarPor}
        </Button>
      </HStack>

      {/* Modal de Gestão de Alunos */}
      <Modal isOpen={alunosModal.isOpen} onClose={alunosModal.onClose} isCentered>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Gerenciar Alunos</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <FormControl mb={4}>
              <FormLabel>Adicionar aluno</FormLabel>
              <HStack>
                <Input
                  placeholder="Nome do aluno"
                  value={newAlunoName}
                  onChange={(e) => setNewAlunoName(e.target.value)}
                />
                <Button
                  leftIcon={<FiUserPlus />}
                  onClick={async () => {
                    const nome = newAlunoName.trim();
                    if (!nome) return;
                    try {
                      const novo = await apiService.addAluno(id, { nome });
                      setAlunos((prev) => [...prev, { ...novo, b1: 0, b2: 0, b3: 0, b4: 0, freq: 0 }]);
                      setNewAlunoName('');
                      toast({ title: 'Aluno adicionado', status: 'success', duration: 2000, isClosable: true });
                    } catch (err) {
                      toast({ title: 'Erro ao adicionar', description: err.message, status: 'error', duration: 3000, isClosable: true });
                    }
                  }}
                >
                  Adicionar
                </Button>
              </HStack>
            </FormControl>

            {alunos.sort((a,b) => a.nome.localeCompare(b.nome)).map((a) => (
              <HStack key={a.id} justify="space-between" mb={3} align="center">
                {editingAlunoId === a.id ? (
                  <HStack flex={1}>
                    <Input value={editingAlunoName} onChange={(e)=> setEditingAlunoName(e.target.value)} />
                    <IconButton aria-label="Salvar" icon={<FiCheck />} colorScheme="green" onClick={async ()=>{
                      const nome = editingAlunoName.trim();
                      if (!nome) return;
                      try {
                        await apiService.updateAluno(id, a.id, { nome });
                        setAlunos(prev => prev.map(x => x.id === a.id ? { ...x, nome } : x));
                        setEditingAlunoId(null);
                        setEditingAlunoName('');
                        toast({ title: 'Aluno atualizado', status: 'success', duration: 2000, isClosable: true });
                      } catch (err) {
                        toast({ title: 'Erro ao atualizar', description: err.message, status: 'error', duration: 3000, isClosable: true });
                      }
                    }} />
                    <IconButton aria-label="Cancelar" icon={<FiX />} onClick={()=>{ setEditingAlunoId(null); setEditingAlunoName(''); }} />
                  </HStack>
                ) : (
                  <>
                    <Text flex={1}>{a.nome}</Text>
                    <IconButton aria-label="Editar" icon={<FiEdit2 />} onClick={()=>{ setEditingAlunoId(a.id); setEditingAlunoName(a.nome); }} />
                    <IconButton aria-label="Excluir" icon={<FiTrash2 />} colorScheme="red" onClick={async ()=>{
                      if (!window.confirm('Remover este aluno?')) return;
                      try {
                        await apiService.removeAluno(id, a.id);
                        setAlunos(prev => prev.filter(x => x.id !== a.id));
                        toast({ title: 'Aluno removido', status: 'success', duration: 2000, isClosable: true });
                      } catch (err) {
                        toast({ title: 'Erro ao remover', description: err.message, status: 'error', duration: 3000, isClosable: true });
                      }
                    }} />
                  </>
                )}
              </HStack>
            ))}
          </ModalBody>
          <ModalFooter>
            <Button onClick={alunosModal.onClose}>Fechar</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
}

export default DetalhesTurma;
