
export enum Role {
  USER = 'user',
  ASSISTANT = 'model'
}

export interface Message {
  id: string;
  role: Role;
  content: string;
  timestamp: Date;
  groundingChunks?: any[];
}

export interface CodeSnippet {
  language: string;
  code: string;
}

export enum ProgrammingLanguage {
  TYPESCRIPT = 'TypeScript',
  PYTHON = 'Python',
  RUST = 'Rust',
  GO = 'Go',
  CPP = 'C++',
  JAVASCRIPT = 'JavaScript',
  JAVA = 'Java',
  SWIFT = 'Swift'
}

export enum AppMode {
  CODING = 'CODING',
  SECURITY = 'SECURITY'
}
