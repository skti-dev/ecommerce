// Resposta recusada pela API: devolve `error` com a mensagem dela, se houver.
export const withApiMessage = async (response, error) => {
  const { message } = await response.json().catch(() => ({}));
  return { ...error, message: message || error.message };
};
