import React from 'react';
import { Alert, Heading, VStack } from '@chakra-ui/react';

/**
 * Componente reutilizável que mostra alertas de desempenho.
 * @param {object} props
 * @param {object} props.notas - Objeto com as notas (ex: { b1: 7, b2: 4 }).
 * @param {number} props.frequencia - O número da frequência (ex: 80).
 * @param {number} [props.mediaMinima=6] - A nota média mínima (opcional).
 * @param {number} [props.freqMinima=75] - A frequência mínima (opcional).
 */
function PerformanceAlerts({ notas, frequencia, mediaMinima = 6, freqMinima = 75 }) {
  const notasBimestres = Object.values(notas);
  
  // Lógica para encontrar notas abaixo da média
  const notasBaixas = notasBimestres.filter(nota => nota < mediaMinima);
  
  // Lógica para verificar a frequência
  const frequenciaBaixa = frequencia < freqMinima;

  const haNotasBaixas = notasBaixas.length > 0;
  const haProblemas = haNotasBaixas || frequenciaBaixa;

  return (
    <VStack spacing={4} align="stretch" mt={6} w="100%">
      <Heading size="md">Alertas Automáticos</Heading>
      
      {/* Alerta de Frequência */}
      {frequenciaBaixa && (
        <Alert status="warning" borderRadius="md">
          Alerta: A sua frequência ({frequencia}%) está abaixo do mínimo ({freqMinima}%).
        </Alert>
      )}

      {/* Alerta de Notas */}
      {haNotasBaixas && (
        <Alert status="error" borderRadius="md">
          Alerta: Você possui {notasBaixas.length} nota(s) abaixo da média ({mediaMinima}).
        </Alert>
      )}

      {/* Mensagem de Sucesso */}
      {!haProblemas && (
        <Alert status="success" borderRadius="md">
          Parabéns! O seu desempenho e frequência estão em dia.
        </Alert>
      )}
    </VStack>
  );
}

export default PerformanceAlerts;
