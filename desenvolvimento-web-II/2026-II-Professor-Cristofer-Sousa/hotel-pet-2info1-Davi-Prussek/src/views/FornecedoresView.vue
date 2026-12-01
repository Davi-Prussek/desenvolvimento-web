<script setup>
import { onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import {
  excluirFornecedor,
  listarFornecedores,
} from '@/services/fornecedorService';

const fornecedores = ref([]);
const carregando = ref(true);
const erro = ref('');
const sucesso = ref(window.history.state?.successMessage || '');

async function carregarFornecedores() {
  carregando.value = true;
  erro.value = '';

  try {
    fornecedores.value = await listarFornecedores();
  } catch (e) {
    erro.value = e.message;
  } finally {
    carregando.value = false;
  }
}

async function excluir(fornecedor) {
  if (!window.confirm('Deseja realmente excluir este fornecedor?')) {
    return;
  }

  erro.value = '';
  sucesso.value = '';

  try {
    await excluirFornecedor(fornecedor.id);
    sucesso.value = 'Fornecedor excluído com sucesso!';
    await carregarFornecedores();
  } catch (e) {
    erro.value = e.message;
  }
}

onMounted(carregarFornecedores);
</script>

<template>
  <div>
    <header class="mb-4">
      <h1 class="text-2xl font-bold">Listagem de Fornecedores</h1>
      <p class="text-body-secondary">
        Empresas e profissionais que fornecem produtos e serviços.
      </p>
    </header>

    <RouterLink
      class="btn btn-primary mb-3"
      to="/fornecedores/novo"
    >
      Novo fornecedor
    </RouterLink>

    <p v-if="sucesso" class="alert alert-success">{{ sucesso }}</p>
    <p v-if="carregando">Carregando fornecedores...</p>
    <p v-else-if="erro" class="alert alert-danger">{{ erro }}</p>

    <table v-else class="table table-striped table-hover">
      <thead>
        <tr>
          <th>Nome</th>
          <th>Razão Social</th>
          <th>CPF ou CNPJ</th>
          <th>Telefone</th>
          <th>Tipo de Serviço</th>
          <th>Ações</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="fornecedor in fornecedores" :key="fornecedor.id">
          <td>{{ fornecedor.nome }}</td>
          <td>{{ fornecedor.razaoSocial }}</td>
          <td>{{ fornecedor.documento }}</td>
          <td>{{ fornecedor.telefone }}</td>
          <td>{{ fornecedor.tipoServico }}</td>
          <td>
            <RouterLink
              :to="`/fornecedores/${fornecedor.id}/editar`"
              class="btn btn-primary btn-sm me-2"
            >
              Editar
            </RouterLink>
            <button
              type="button"
              class="btn btn-danger btn-sm"
              @click="excluir(fornecedor)"
            >
              Excluir
            </button>
          </td>
        </tr>
        <tr v-if="!fornecedores.length">
          <td colspan="6">Nenhum fornecedor cadastrado.</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
