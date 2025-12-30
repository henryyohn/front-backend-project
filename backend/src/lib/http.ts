export function jsonOk<T>(data: T) {
  return { ok: true as const, data }
}

export function jsonErr(message: string, code: string = 'BAD_REQUEST') {
  return { ok: false as const, error: { code, message } }
}


