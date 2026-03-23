export interface RepositorySchema {
  id: number;
  name: string;
  owner: string;
}

export interface ScriptSchema {
  id: number;
  file_path: string;
  commit_hash: string;
  author: string;
  uploaded_at: string;
  repository: RepositorySchema;
}
