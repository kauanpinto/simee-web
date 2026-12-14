const MESSAGES = {
  network_error: "Sem conexão com o servidor. Verifique sua internet.",
  unauthorized: "Sua sessão expirou. Entre novamente.",
  not_found: "Aparelho não encontrado.",
  internal_error: "Instabilidade no servidor. Tente novamente em instantes.",
};

export function messageFor(error) {
  if (error?.status === 429) return "Muitas tentativas. Aguarde um pouco e tente de novo.";

  if (MESSAGES[error?.code]) return MESSAGES[error.code];

  if (error?.status >= 500) return MESSAGES.internal_error;

  return "Algo deu errado. Tente novamente.";
}
