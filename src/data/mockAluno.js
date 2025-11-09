// Simula os dados do aluno atualmente logado.
// No futuro (Fase 4), isto virá de uma chamada de API (ex: api.get('/meu-boletim'))

export const mockAlunoData = {
  nome: 'Ana Silva', // Simulando que a Ana (aluna) logou
  turma: 'Turma 801 A',
  disciplinas: [
    {
      id: 'd1',
      nome: 'Matemática',
      professor: 'Prof. Carlos',
      notas: { b1: 5, b2: 6, b3: 7, b4: 8 },
      frequencia: 90,
    },
    {
      id: 'd2',
      nome: 'História',
      professor: 'Prof. Maria',
      notas: { b1: 10, b2: 9, b3: 10, b4: 9 },
      frequencia: 95,
    },
    {
      id: 'd3',
      nome: 'Ciências',
      professor: 'Prof. João',
      notas: { b1: 4, b2: 5, b3: 6, b4: 5 },
      frequencia: 74, // Frequência baixa (alerta!)
    },
  ],
};
