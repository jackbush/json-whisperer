export interface Issue {
  line: number       // 1-based
  startChar: number  // 0-based offset within the line
  endChar: number    // 0-based offset within the line
  message: string
  fixable: boolean
}

export interface ValidationResult {
  status: 'empty' | 'valid' | 'invalid'
  issues: Issue[]
}

export type StatusState = 'empty' | 'checking' | 'valid' | 'invalid'
