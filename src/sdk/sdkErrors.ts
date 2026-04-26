export class YellowStudioError extends Error {
  code: string

  constructor(code: string, message: string) {
    super(message)
    this.code = code
    this.name = 'YellowStudioError'
  }
}

export function asErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message
  }

  if (typeof error === 'string') {
    return error
  }

  return 'An unexpected error interrupted the Yellow flow.'
}

export function isAllowanceError(error: unknown) {
  const message = asErrorMessage(error).toLowerCase()
  return message.includes('allowance') || message.includes('approve')
}
