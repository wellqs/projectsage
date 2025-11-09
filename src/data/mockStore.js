// src/data/mockStore.js
// Store em memória com persistência em localStorage para dados simulados

import { mockTurmas as seedTurmas } from './mockData';

const STORAGE_KEY = 'sageMockTurmas';

const deepCopy = (obj) => JSON.parse(JSON.stringify(obj));

function loadInitial() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return deepCopy(seedTurmas);
}

let turmas = loadInitial();

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(turmas));
  } catch (_) {}
}

const genId = (prefix = 't') => {
  const uuid = (typeof crypto !== 'undefined' && crypto.randomUUID) ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return `${prefix}${uuid.replace(/[^a-zA-Z0-9]/g, '').slice(0, 8)}`;
};

// Turmas
export function getTurmas() {
  return deepCopy(turmas);
}

export function getTurmaById(id) {
  return deepCopy(turmas.find(t => t.id === id) || null);
}

export function createTurma(data) {
  const nova = {
    id: genId('t'),
    nome: data.nome?.trim() || 'Nova Turma',
    disciplina: data.disciplina?.trim() || 'Disciplina',
    periodo: data.periodo?.trim() || 'Manhã',
    alunos: Array.isArray(data.alunos) ? deepCopy(data.alunos) : [],
  };
  turmas.push(nova);
  persist();
  return deepCopy(nova);
}

export function updateTurma(id, patch) {
  const idx = turmas.findIndex(t => t.id === id);
  if (idx === -1) return null;
  const atual = turmas[idx];
  turmas[idx] = {
    ...atual,
    ...patch,
    alunos: Array.isArray(patch?.alunos) ? deepCopy(patch.alunos) : atual.alunos,
  };
  persist();
  return deepCopy(turmas[idx]);
}

export function deleteTurma(id) {
  const before = turmas.length;
  turmas = turmas.filter(t => t.id !== id);
  const removed = turmas.length !== before;
  if (removed) persist();
  return removed;
}

// Notas/frequência dos alunos de uma turma
export function setTurmaAlunosNotas(turmaId, alunosData) {
  const idx = turmas.findIndex(t => t.id === turmaId);
  if (idx === -1) return false;
  const atual = turmas[idx];
  const byId = Object.fromEntries(atual.alunos.map(a => [a.id, a]));
  alunosData.forEach(a => {
    if (byId[a.id]) {
      byId[a.id] = { ...byId[a.id], ...a };
    }
  });
  turmas[idx] = { ...atual, alunos: Object.values(byId) };
  persist();
  return true;
}

// Alunos (para próxima etapa; não usado ainda nas telas)
export function addAluno(turmaId, aluno) {
  const idx = turmas.findIndex(t => t.id === turmaId);
  if (idx === -1) return null;
  const novo = { id: aluno.id || genId('a'), nome: aluno.nome?.trim() || 'Aluno' };
  turmas[idx].alunos.push(novo);
  persist();
  return deepCopy(novo);
}

export function updateAluno(turmaId, alunoId, data) {
  const t = turmas.find(t => t.id === turmaId);
  if (!t) return null;
  const i = t.alunos.findIndex(a => a.id === alunoId);
  if (i === -1) return null;
  t.alunos[i] = { ...t.alunos[i], ...data };
  persist();
  return deepCopy(t.alunos[i]);
}

export function removeAluno(turmaId, alunoId) {
  const t = turmas.find(t => t.id === turmaId);
  if (!t) return false;
  const before = t.alunos.length;
  t.alunos = t.alunos.filter(a => a.id !== alunoId);
  const removed = t.alunos.length !== before;
  if (removed) persist();
  return removed;
}

