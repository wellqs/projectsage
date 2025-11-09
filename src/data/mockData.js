// Estes são os dados simulados que o nosso front-end vai consumir
// até que tenhamos uma API real (Fase 4).

export const mockTurmas = [
  {
    id: 't1',
    nome: 'Turma 801 A',
    disciplina: 'Matemática',
    periodo: 'Manhã',
    alunos: [
      { id: 'a1', nome: 'Ana Silva' },
      { id: 'a2', nome: 'Bruno Costa' },
      { id: 'a3', nome: 'Carla Dias' },
    ],
  },
  {
    id: 't2',
    nome: 'Turma 901 B',
    disciplina: 'História',
    periodo: 'Manhã',
    alunos: [
      { id: 'a4', nome: 'Daniel Moreira' },
      { id: 'a5', nome: 'Elisa Fernandes' },
    ],
  },
  {
    id: 't3',
    nome: 'Turma 702 A',
    disciplina: 'Ciências',
    periodo: 'Tarde',
    alunos: [
      { id: 'a6', nome: 'Fábio Guedes' },
      { id: 'a7', nome: 'Gabriela Lima' },
      { id: 'a8', nome: 'Hugo Matos' },
    ],
  },
];