const API_URL = 'http://localhost:3000';

async function verificarResposta(resposta, mensagemErro) {
  if (!resposta.ok) {
    throw new Error(mensagemErro);
  }

  return resposta;
}

export async function listarFornecedores() {
  const resposta = await verificarResposta(
    await fetch(`${API_URL}/fornecedores`),
    'Não foi possível carregar os fornecedores.',
  );

  return resposta.json();
}

export async function buscarFornecedor(id) {
  const resposta = await verificarResposta(
    await fetch(`${API_URL}/fornecedores/${id}`),
    'Não foi possível carregar os dados do fornecedor.',
  );

  return resposta.json();
}

export async function cadastrarFornecedor(fornecedor) {
  const resposta = await verificarResposta(
    await fetch(`${API_URL}/fornecedores`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(fornecedor),
    }),
    'Não foi possível cadastrar o fornecedor.',
  );

  return resposta.json();
}

export async function atualizarFornecedor(id, fornecedor) {
  const resposta = await verificarResposta(
    await fetch(`${API_URL}/fornecedores/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(fornecedor),
    }),
    'Não foi possível atualizar o fornecedor.',
  );

  return resposta.json();
}

export async function excluirFornecedor(id) {
  await verificarResposta(
    await fetch(`${API_URL}/fornecedores/${id}`, {
      method: 'DELETE',
    }),
    'Não foi possível excluir o fornecedor.',
  );
}
