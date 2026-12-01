<script setup>
import { computed, onMounted, ref } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import {
  atualizarFornecedor,
  buscarFornecedor,
} from '@/services/fornecedorService';

const route = useRoute();
const router = useRouter();
const fornecedor = ref({
  nome: '',
  razaoSocial: '',
  documento: '',
  telefone: '',
  tipoServico: '',
});
const carregando = ref(true);
const salvando = ref(false);
const erro = ref('');

const tiposServico = ['Ração', 'Banho', 'Medicamentos', 'Utensílios', 'Outros'];

const formularioValido = computed(() =>
  fornecedor.value.nome.trim() !== '' &&
  fornecedor.value.razaoSocial.trim() !== '' &&
  fornecedor.value.documento.replace(/\D/g, '').length >= 11 &&
  fornecedor.value.telefone.replace(/\D/g, '').length >= 10 &&
  fornecedor.value.tipoServico !== '',
);

function formatarDocumento(valor) {
  const numeros = valor.replace(/\D/g, '').slice(0, 14);

  if (numeros.length <= 11) {
    return numeros
      .replace(/^(\d{3})(\d)/, '$1.$2')
      .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
      .replace(/\.(\d{3})(\d)/, '.$1-$2');
  }

  return numeros
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/(\d{3})(\d)/, '$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2');
}

function formatarTelefone(valor) {
  const numeros = valor.replace(/\D/g, '').slice(0, 11);

  if (numeros.length <= 2) {
    return numeros.length ? `(${numeros}` : '';
  }
  if (numeros.length <= 6) {
    return `(${numeros.slice(0, 2)}) ${numeros.slice(2)}`;
  }
  if (numeros.length <= 10) {
    return `(${numeros.slice(0, 2)}) ${numeros.slice(2, 6)}-${numeros.slice(6)}`;
  }
  return `(${numeros.slice(0, 2)}) ${numeros.slice(2, 7)}-${numeros.slice(7)}`;
}

async function carregarFornecedor() {
  carregando.value = true;
  erro.value = '';

  try {
    fornecedor.value = await buscarFornecedor(route.params.id);
  } catch (e) {
    erro.value = e.message;
  } finally {
    carregando.value = false;
  }
}

async function salvarFornecedor() {
  erro.value = '';

  if (!formularioValido.value) {
    erro.value = 'Preencha corretamente os campos obrigatórios.';
    return;
  }

  salvando.value = true;

  try {
    await atualizarFornecedor(route.params.id, {
      nome: fornecedor.value.nome.trim(),
      razaoSocial: fornecedor.value.razaoSocial.trim(),
      documento: fornecedor.value.documento,
      telefone: fornecedor.value.telefone,
      tipoServico: fornecedor.value.tipoServico,
    });

    await router.push({
      path: '/fornecedores',
      state: { successMessage: 'Fornecedor atualizado com sucesso!' },
    });
  } catch (e) {
    erro.value = e.message;
  } finally {
    salvando.value = false;
  }
}

onMounted(carregarFornecedor);
</script>

<template>
  <div>
    <p v-if="carregando">Carregando fornecedor...</p>

    <template v-else>
      <header class="mb-4">
        <h1 class="text-2xl font-bold">Editar Fornecedor</h1>
      </header>

      <form @submit.prevent="salvarFornecedor">
        <div class="mb-3">
          <label for="nome" class="form-label">Nome *</label>
          <input id="nome" v-model="fornecedor.nome" class="form-control" required />
          <small v-if="!fornecedor.nome.trim()" class="text-danger">
            Ops, campo obrigatório. Por favor, preencha-o!
          </small>
        </div>

        <div class="mb-3">
          <label for="razaoSocial" class="form-label">Razão Social *</label>
          <input id="razaoSocial" v-model="fornecedor.razaoSocial" class="form-control" required />
          <small v-if="!fornecedor.razaoSocial.trim()" class="text-danger">
            Ops, campo obrigatório. Por favor, preencha-o!
          </small>
        </div>

        <div class="mb-3">
          <label for="documento" class="form-label">CPF ou CNPJ *</label>
          <input
            id="documento"
            :value="fornecedor.documento"
            @input="fornecedor.documento = formatarDocumento($event.target.value)"
            class="form-control"
            required
          />
          <small v-if="fornecedor.documento.replace(/\D/g, '').length < 11" class="text-danger">
            Ops, campo obrigatório. Por favor, preencha-o!
          </small>
        </div>

        <div class="mb-3">
          <label for="telefone" class="form-label">Telefone *</label>
          <input
            id="telefone"
            :value="fornecedor.telefone"
            @input="fornecedor.telefone = formatarTelefone($event.target.value)"
            class="form-control"
            type="tel"
            required
          />
          <small v-if="fornecedor.telefone.replace(/\D/g, '').length < 10" class="text-danger">
            Ops, campo obrigatório. Por favor, preencha-o!
          </small>
        </div>

        <div class="mb-3">
          <label for="tipoServico" class="form-label">Tipo de Serviço *</label>
          <select id="tipoServico" v-model="fornecedor.tipoServico" class="form-select" required>
            <option value="" disabled>Selecione o tipo de serviço</option>
            <option v-for="tipo in tiposServico" :key="tipo" :value="tipo">{{ tipo }}</option>
          </select>
          <small v-if="!fornecedor.tipoServico" class="text-danger">
            Ops, campo obrigatório. Por favor, preencha-o!
          </small>
        </div>

        <p v-if="erro" class="alert alert-danger">{{ erro }}</p>

        <button type="submit" class="btn btn-success me-2" :disabled="!formularioValido || salvando">
          {{ salvando ? 'Salvando...' : 'Salvar Fornecedor' }}
        </button>
        <RouterLink to="/fornecedores" class="btn btn-secondary">
          Cancelar
        </RouterLink>
      </form>
    </template>

    <p v-if="erro && carregando" class="alert alert-danger">{{ erro }}</p>
  </div>
</template>
