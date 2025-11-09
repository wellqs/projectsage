import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  Box, Heading, Text, Button, Alert, VStack, SimpleGrid, Stat, StatLabel,
  StatNumber, StatHelpText, Flex, HStack, Input, Spinner, Card, CardHeader,
  CardBody, Tag
} from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import api from '../services/apiService';

// --- Componente de Alerta Simulado ---
// No futuro, isto seria um componente separado em `src/components/`
// e receberia dados reais (props) em vez de simular.
function PerformanceAlertsMock() {
  // SIMULAÇÃO: No mundo real, estes dados viriam de uma API
  const mockData = {
    notaBaixa: true,
    frequenciaBaixa: true,
  };

  return (
    <VStack spacing={4} align="stretch" mt={6} w="100%">
      <Heading size="md">Alertas Automáticos</Heading>
      {mockData.notaBaixa && (
        // CORREÇÃO 2: A tag <AlertIcon /> foi REMOVIDA daqui.
        // O Chakra UI adiciona o ícone automaticamente com base no 'status'.
        <Alert status="error" borderRadius="md">
          Alerta: A sua nota em Matemática (4.5) está abaixo da média (6.0).
        </Alert>
      )}
      {mockData.frequenciaBaixa && (
        // CORREÇÃO 3: A tag <AlertIcon /> foi REMOVIDA daqui.
        <Alert status="warning" borderRadius="md">
          Alerta: A sua frequência em História (70%) está abaixo do mínimo (75%).
        </Alert>
      )}
      {!mockData.notaBaixa && !mockData.frequenciaBaixa && (
        // CORREÇÃO 4: A tag <AlertIcon /> foi REMOVIDA daqui.
        <Alert status="success" borderRadius="md">
          Parabéns! O seu desempenho e frequência estão em dia.
        </Alert>
      )}
    </VStack>
  );
}
// --- Fim do Componente Simulado ---


function Dashboard() {
  const auth = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [turmas, setTurmas] = useState([]);
  const [filtro, setFiltro] = useState('');

  useEffect(() => {
    if (auth.user?.role !== 'professor') return;
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const t = await api.getTurmas();
        // Enriquecer com métricas simuladas
        const detalhadas = await Promise.all(
          t.map(async (turma) => {
            try {
              const d = await api.getDetalhesTurma(turma.id);
              const medias = d.alunos.map(a => (a.b1 + a.b2 + a.b3 + a.b4) / 4);
              const mediaTurma = medias.length ? (medias.reduce((a,b)=>a+b,0)/medias.length) : 0;
              const freqMedia = d.alunos.length ? Math.round(d.alunos.reduce((acc,a)=> acc + (a.freq ?? 0),0) / d.alunos.length) : 0;
              const emRisco = d.alunos.filter(a => ((a.b1 + a.b2 + a.b3 + a.b4)/4) < 6 || (a.freq ?? 0) < 75).length;
              return { ...turma, _metrics: { mediaTurma, freqMedia, emRisco } };
            } catch {
              return { ...turma, _metrics: { mediaTurma: 0, freqMedia: 0, emRisco: 0 } };
            }
          })
        );
        setTurmas(detalhadas);
      } catch (err) {
        setError(err.message || 'Falha ao carregar turmas');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [auth.user?.role]);

  const turmasFiltradas = turmas.filter(t => {
    const q = filtro.toLowerCase();
    return (
      t.nome.toLowerCase().includes(q) ||
      t.disciplina.toLowerCase().includes(q) ||
      t.periodo.toLowerCase().includes(q)
    );
  });

  const totalTurmas = turmas.length;
  const totalAlunos = turmas.reduce((acc, t) => acc + (t.alunos?.length || 0), 0);
  const mediaGlobal = turmas.length
    ? (turmas.reduce((acc, t) => acc + (t._metrics?.mediaTurma || 0), 0) / turmas.length).toFixed(1)
    : '0.0';
  const freqGlobal = turmas.length
    ? Math.round(turmas.reduce((acc, t) => acc + (t._metrics?.freqMedia || 0), 0) / turmas.length)
    : 0;

  // Esta função decide o que renderizar com base no papel do usuário
  const renderDashboardPorPapel = () => {
    // Verificamos se auth.user existe antes de aceder a 'role'
    switch (auth.user?.role) {
      case 'aluno':
        return (
          <Box>
            <Heading>Painel do Aluno</Heading>
            <Text>Olá, {auth.user.name}. Veja o seu desempenho.</Text>
            <PerformanceAlertsMock />
            {/* Aqui entrariam gráficos de notas, lista de frequência, etc. */}
          </Box>
        );
      case 'professor':
        return (
          <Box>
            {/* Banner colorido */}
            <Box bgGradient="linear(to-r, brand.600, secondary.600)" color="white" p={6} borderRadius="md" mb={6}>
              <Heading size="lg">Painel do Professor</Heading>
              <Text opacity={0.9}>Olá, {auth.user.name}. Acompanhe suas turmas e alunos.</Text>
            </Box>

            {/* KPIs */}
            <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={4} mb={6}>
              <Stat bg="white" p={4} borderRadius="md" shadow="sm" borderLeftWidth="4px" borderLeftColor="brand.500">
                <StatLabel color="textMuted">Total de Turmas</StatLabel>
                <StatNumber color="brand.700">{totalTurmas}</StatNumber>
              </Stat>
              <Stat bg="white" p={4} borderRadius="md" shadow="sm" borderLeftWidth="4px" borderLeftColor="secondary.500">
                <StatLabel color="textMuted">Total de Alunos</StatLabel>
                <StatNumber color="secondary.600">{totalAlunos}</StatNumber>
              </Stat>
              <Stat bg="white" p={4} borderRadius="md" shadow="sm" borderLeftWidth="4px" borderLeftColor="accent.500">
                <StatLabel color="textMuted">Média Geral</StatLabel>
                <StatNumber color="accent.600">{mediaGlobal}</StatNumber>
                <StatHelpText>0–10</StatHelpText>
              </Stat>
              <Stat bg="white" p={4} borderRadius="md" shadow="sm" borderLeftWidth="4px" borderLeftColor="brand.500">
                <StatLabel color="textMuted">Frequência Geral</StatLabel>
                <StatNumber color={freqGlobal < 75 ? 'orange.500' : 'brand.700'}>{freqGlobal}%</StatNumber>
                <StatHelpText>0–100%</StatHelpText>
              </Stat>
            </SimpleGrid>

            {/* Alertas agregados simples */}
            {error && (
              <Alert status="error" borderRadius="md" mb={4}>{error}</Alert>
            )}
            {loading && (
              <Flex align="center" justify="center" h="20vh"><Spinner size="lg" /></Flex>
            )}

            {/* Filtro e ações */}
            <HStack mb={4} justify="space-between">
              <Input
                placeholder="Filtrar por nome, disciplina ou período"
                value={filtro}
                onChange={(e)=> setFiltro(e.target.value)}
                maxW="360px"
              />
              <Button as={RouterLink} to="/turmas" colorScheme="blue" variant="outline">
                Ir para Minhas Turmas
              </Button>
            </HStack>

            {/* Lista de turmas com KPIs */}
            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={5}>
              {turmasFiltradas.map((t) => {
                const risco = (t._metrics?.emRisco || 0) > 0;
                const headerBg = risco ? 'red.50' : 'brand.50';
                const headerColor = risco ? 'red.700' : 'brand.700';
                return (
                  <Card key={t.id} _hover={{ shadow: 'md', transform: 'translateY(-2px)' }} transition="all 0.2s" m={1} borderTopWidth="4px" borderTopColor={risco ? 'red.400' : 'brand.400'}>
                    <CardHeader bg={headerBg} color={headerColor} borderTopRadius="md">
                      <Heading size="md">{t.nome}</Heading>
                      <Text>{t.disciplina} • {t.periodo}</Text>
                    </CardHeader>
                    <CardBody>
                      <HStack spacing={6} mb={3}>
                        <Stat>
                          <StatLabel>Média</StatLabel>
                          <StatNumber color={(t._metrics?.mediaTurma||0) < 6 ? 'red.500' : 'accent.600'}>
                            {(t._metrics?.mediaTurma || 0).toFixed(1)}
                          </StatNumber>
                        </Stat>
                        <Stat>
                          <StatLabel>Frequência</StatLabel>
                          <StatNumber color={(t._metrics?.freqMedia||0) < 75 ? 'orange.500' : 'brand.700'}>
                            {t._metrics?.freqMedia || 0}%
                          </StatNumber>
                        </Stat>
                      </HStack>
                      <HStack justify="space-between" align="center">
                        <Tag colorScheme={risco ? 'red' : 'green'}>
                          {t._metrics?.emRisco || 0} em risco
                        </Tag>
                        <HStack>
                          <Button as={RouterLink} to={`/turmas/${t.id}`} size="sm" colorScheme="brand">
                            Lançar Notas
                          </Button>
                          <Button as={RouterLink} to={`/turmas/${t.id}`} size="sm" variant="outline">
                            Abrir Turma
                          </Button>
                        </HStack>
                      </HStack>
                    </CardBody>
                  </Card>
                );
              })}
            </SimpleGrid>
          </Box>
        );
      case 'responsavel':
        return (
          <Box>
            <Heading>Painel do Responsável</Heading>
            <Text>Olá, {auth.user.name}. Acompanhe o(a) estudante.</Text>
            <Text mt={4}>Desempenho de [Nome do Aluno Vinculado]:</Text>
            <PerformanceAlertsMock />
            {/* Aqui seriam exibidos os mesmos alertas do aluno */}
          </Box>
        );
      default:
        // Caso o papel do usuário não seja reconhecido
        return <Text>Papel de usuário desconhecido.</Text>;
    }
  };

  return (
    <Box p={8} maxW="1200px" mx="auto">
      {/* Botão de Sair */}
      <Button onClick={auth.logout} colorScheme="red" size="sm" float="right">
        Sair
      </Button>
      
      {/* Renderiza o painel correto */}
      {renderDashboardPorPapel()}
    </Box>
  );
}

export default Dashboard;
