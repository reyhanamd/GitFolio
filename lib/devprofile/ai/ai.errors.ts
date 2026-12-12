export type AiErrorCode =
  | 'AI_NOT_CONFIGURED'
  | 'AI_AUTH_FAILED'
  | 'AI_RATE_LIMITED'
  | 'AI_TIMEOUT'
  | 'AI_MALFORMED_OUTPUT'
  | 'AI_SERVICE_ERROR';

export class AiServiceError extends Error {
  status: number;
  code: AiErrorCode;

  constructor(message: string, status: number, code: AiErrorCode) {
    super(message);
    this.name = 'AiServiceError';
    this.status = status;
    this.code = code;
  }
}
