import React, { useEffect, useState } from 'react';
import {
  Box, Heading, Text, Table, Thead, Tbody, Tr, Th, Td,
  TableContainer, VStack, SimpleGrid, Stat, StatNumber, Flex, Spinner, Alert, AlertIcon
} from '@chakra-ui/react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/apiService';
import PerformanceAlerts from '../components/PerformanceAlerts'; // 2. Importa o novo componente de alertas

// Função auxiliar para calcular a média
const calcularMedia = (notas) => {
  const valores = Object.values(notas);
  const soma = valores.reduce((acc, nota) => acc + nota, 0);
  return (soma / valores.length).toFixed(1);
};

// Função auxiliar para calcular a frequência geral
const calcularFrequenciaGeral = (disciplinas) => {
  const soma = disciplinas.reduce((acc, d) => acc + d.frequencia, 0);
  return (soma / disciplinas.length).toFixed(0);
};

function BoletimAluno() {
  const { user } = useAuth();
  const [dados, setDados] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBoletim = async () => {
      try {
        setLoading(true);
        setError(null);
        const resp = await api.getBoletim(user?.id);
        setDados(resp);
      } catch (err) {
        console.error('Erro ao carregar boletim:', err);
        setError(err.message || 'Não foi possível carregar o boletim.');
      } finally {
        setLoading(false);
      }
    };
    fetchBoletim();
  }, [user?.id]);

  if (loading) {
    return (
      <Flex justify="center" align="center" h="50vh">
        <Spinner size="xl" />
      </Flex>
    );
  }

  if (error) {
    return (
      <Alert status="error" borderRadius="md">
        <AlertIcon />
        {error}
      </Alert>
    );
  }

  if (!dados) return null;

  const freqGeral = calcularFrequenciaGeral(dados.disciplinas);

  return (
    <Box>
      <Heading as="h1" size="lg" mb={1}>
        Meu Desempenho
      </Heading>
      <Text fontSize="xl" color="gray.600" mb={6}>
        Olá, {user.name}. Este é o seu boletim.
      </Text>

      {/* 3. Mostra os Alertas para a Frequência Geral */}
      <PerformanceAlerts notas={{}} frequencia={freqGeral} />

      {/* 4. Tabela de Notas (Read-Only) */}
      <Heading as="h2" size="md" mt={8} mb={4}>
        Notas por Disciplina
      </Heading>
      <TableContainer bg="white" borderRadius="md" shadow="md">
        <Table variant="striped">
          <Thead bg="gray.100">
            <Tr>
              <Th>Disciplina</Th>
              <Th isNumeric>Bimestre 1</Th>
              <Th isNumeric>Bimestre 2</Th>
              <Th isNumeric>Bimestre 3</Th>
              <Th isNumeric>Bimestre 4</Th>
              <Th isNumeric>Média Final</Th>
              <Th isNumeric>Frequência (%)</Th>
            </Tr>
          </Thead>
          <Tbody>
            {dados.disciplinas.map((disciplina) => (
              <Tr key={disciplina.id}>
                <Td>
                  <Text fontWeight="bold">{disciplina.nome}</Text>
                  <Text fontSize="sm" color="gray.500">{disciplina.professor}</Text>
                </Td>
                <Td isNumeric>{disciplina.notas.b1}</Td>
                <Td isNumeric>{disciplina.notas.b2}</Td>
                <Td isNumeric>{disciplina.notas.b3}</Td>
                <Td isNumeric>{disciplina.notas.b4}</Td>
                <Td isNumeric>
                  <Stat>
                    {/* 5. Mostra a Média */}
                    <StatNumber>{calcularMedia(disciplina.notas)}</StatNumber>
                  </Stat>
                </Td>
                <Td isNumeric>
                  {/* 6. Mostra a Frequência com cor condicional */}
                  <Text color={disciplina.frequencia < 75 ? 'red.500' : 'inherit'}>
                    {disciplina.frequencia}%
                  </Text>
                </Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      </TableContainer>
    </Box>
  );
}

export default BoletimAluno;
