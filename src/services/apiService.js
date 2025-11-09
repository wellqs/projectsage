// src/services/apiService.js

import { mockAlunoData } from '../data/mockAluno';
import {
  getTurmas as storeGetTurmas,
  getTurmaById as storeGetTurmaById,
  createTurma as storeCreateTurma,
  updateTurma as storeUpdateTurma,
  deleteTurma as storeDeleteTurma,
  setTurmaAlunosNotas as storeSetTurmaAlunosNotas,
  addAluno as storeAddAluno,
  updateAluno as storeUpdateAluno,
  removeAluno as storeRemoveAluno,
} from '../data/mockStore';

// --- Função de Simulação de Rede ---
// Uma função auxiliar para simular latência de rede
const networkDelay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// --- SIMULAÇÃO DA API DE AUTENTICAÇÃO ---

/**
 * Simula o login. No mundo real, enviaria username/password
 * e receberia um token JWT e dados do usuário.
 */
export const login = async (username, role) => {
  await networkDelay(600);
  
  // Simula diferentes usuários com base no papel
  switch (role) {
    case 'aluno':
      return {
        name: username,
        role: 'aluno',
        id: 'aluno123',
        token: 'simulated-token-aluno'
      };
    case 'professor':
      return {
        name: username,
        role: 'professor',
        id: 'prof456',
        token: 'simulated-token-professor'
      };
    case 'responsavel':
      return {
        name: username,
        role: 'responsavel',
        id: 'resp789',
        token: 'simulated-token-responsavel'
      };
    default:
      throw new Error("Papel desconhecido");
  }
};

// --- SIMULAÇÃO DA API DE TURMAS (PROFESSOR) ---

/**
 * Simula a busca da lista de turmas do professor.
 */
export const getTurmas = async () => {
  await networkDelay(700);
  
  // No mundo real, a API filtraria as turmas pelo ID do professor (do token)
  return storeGetTurmas();
};

/**
 * Simula a busca dos detalhes de UMA turma.
 */
export const getDetalhesTurma = async (turmaId) => {
  await networkDelay(400);
  
  const turmaEncontrada = storeGetTurmaById(turmaId);
  
  if (turmaEncontrada) {
    // Adiciona dados simulados de notas/frequência
    const alunosComNotas = turmaEncontrada.alunos.map(aluno => ({
      ...aluno,
      b1: Math.floor(Math.random() * 8) + 3, // Notas entre 3 e 10
      b2: Math.floor(Math.random() * 8) + 3,
      b3: Math.floor(Math.random() * 8) + 3,
      b4: Math.floor(Math.random() * 8) + 3,
      freq: Math.floor(Math.random() * 10) + 91, // Frequência entre 91 e 100
    }));
    return { ...turmaEncontrada, alunos: alunosComNotas };
  } else {
    throw new Error("Turma não encontrada");
  }
};

/**
 * Simula o salvamento das notas e frequências de uma turma.
 */
export const saveTurmaNotas = async (turmaId, alunosData) => {
  await networkDelay(1200); // Salvar é mais lento
  
  // Simulação: Apenas logamos os dados que *seriam* enviados para a API
  console.log(`[API SIMULADA] Salvando dados para Turma ID: ${turmaId}`);
  console.log(alunosData);
  
  // Simula um erro aleatório (20% de chance)
  if (Math.random() < 0.2) {
    throw new Error("Erro de rede simulado. Não foi possível salvar.");
  }
  
  storeSetTurmaAlunosNotas(turmaId, alunosData);
  return { success: true, message: "Notas salvas com sucesso." };
};

// --- SIMULAÇÃO DA API DO BOLETIM (ALUNO/RESPONSÁVEL) ---

/**
 * Simula a busca do boletim do aluno logado.
 */
export const getBoletim = async (alunoId) => {
  await networkDelay(800);
  
  // No mundo real, a API usaria o `alunoId` (do token) para buscar os dados.
  // Aqui, apenas retornamos os dados simulados.
  return mockAlunoData;
};

// --- CRUD de Turmas (Professor) ---
export const createTurma = async (data) => {
  await networkDelay(500);
  return storeCreateTurma(data);
};

export const updateTurma = async (id, data) => {
  await networkDelay(500);
  const updated = storeUpdateTurma(id, data);
  if (!updated) throw new Error('Turma não encontrada');
  return updated;
};

export const deleteTurma = async (id) => {
  await networkDelay(500);
  const ok = storeDeleteTurma(id);
  if (!ok) throw new Error('Turma não encontrada');
  return { success: true };
};

// --- CRUD de Alunos (Professor) ---
export const addAluno = async (turmaId, aluno) => {
  await networkDelay(400);
  const novo = storeAddAluno(turmaId, aluno);
  if (!novo) throw new Error('Turma não encontrada');
  return novo;
};

export const updateAluno = async (turmaId, alunoId, data) => {
  await networkDelay(400);
  const updated = storeUpdateAluno(turmaId, alunoId, data);
  if (!updated) throw new Error('Aluno ou turma não encontrado');
  return updated;
};

export const removeAluno = async (turmaId, alunoId) => {
  await networkDelay(400);
  const ok = storeRemoveAluno(turmaId, alunoId);
  if (!ok) throw new Error('Aluno ou turma não encontrado');
  return { success: true };
};

// Empacota tudo em um objeto 'default' para facilitar a importação
const apiService = {
  login,
  getTurmas,
  getDetalhesTurma,
  saveTurmaNotas,
  getBoletim,
  createTurma,
  updateTurma,
  deleteTurma,
  addAluno,
  updateAluno,
  removeAluno,
};

export default apiService;
