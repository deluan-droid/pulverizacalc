CREATE TABLE usuarios (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  nome TEXT NOT NULL,
  cidade TEXT NOT NULL,
  uf TEXT NOT NULL,
  telefone TEXT,
  senha_hash TEXT,
  senha_sal TEXT,
  senha_iter INTEGER,
  google_sub TEXT UNIQUE,
  criado_em TEXT NOT NULL,
  atualizado_em TEXT NOT NULL
);
-- Só o SHA-256 do token fica no banco; o token vive no cookie HttpOnly.
CREATE TABLE sessoes (
  token_hash TEXT PRIMARY KEY,
  usuario_id TEXT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  expira_em INTEGER NOT NULL
);
CREATE INDEX sessoes_usuario ON sessoes(usuario_id);
-- Histórico de aceites: só recebe linhas novas. Vale a mais recente de cada tipo.
CREATE TABLE aceites (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id TEXT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  tipo TEXT NOT NULL CHECK (tipo IN ('termos', 'privacidade', 'comercial')),
  versao TEXT NOT NULL,
  aceito INTEGER NOT NULL CHECK (aceito IN (0, 1)),
  em TEXT NOT NULL
);
CREATE INDEX aceites_usuario ON aceites(usuario_id, tipo, id);
-- Entrada com Google de quem ainda não tem conta: espera cidade/UF e aceites por 15 minutos.
CREATE TABLE pendentes (
  token_hash TEXT PRIMARY KEY,
  google_sub TEXT NOT NULL,
  email TEXT NOT NULL,
  nome TEXT NOT NULL,
  expira_em INTEGER NOT NULL
);
CREATE TABLE tentativas (
  chave TEXT PRIMARY KEY,
  expira_em INTEGER NOT NULL,
  qtd INTEGER NOT NULL
);
CREATE TABLE projetos (
  id TEXT NOT NULL,
  usuario_id TEXT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  dados TEXT NOT NULL,
  atualizado_em TEXT NOT NULL,
  PRIMARY KEY (usuario_id, id)
);
