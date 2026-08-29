// Substitua pelas suas credenciais do painel do Supabase
const SUPABASE_URL = 'https://seu-projeto.supabase.co';
const SUPABASE_KEY = 'sua-chave-anon-publica';

// Inicializa o cliente
const _supabase = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// Exemplo de busca de dados
async function buscarDados() {
  const { data, error } = await _supabase.from('sua_tabela').select('*');
  if (error) console.error('Erro:', error);
  else console.log('Dados:', data);
}

buscarDados();