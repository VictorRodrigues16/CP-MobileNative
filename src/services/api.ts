import axios from 'axios';

export interface Quote {
  id: number;
  quote: string;
  author: string;
}

export interface DummyCategory {
  slug: string;
  name: string;
  url: string;
}

export interface CategoryOption {
  slug: string;
  name: string;
  icon: string;
}

interface MyMemoryResponse {
  responseData: {
    translatedText: string;
    match: number;
  };
  responseStatus: number;
}

const api = axios.create({
  baseURL: 'https://dummyjson.com',
  timeout: 10000,
});

const translateApi = axios.create({
  baseURL: 'https://api.mymemory.translated.net',
  timeout: 10000,
});

// Mapeia slugs do DummyJSON para categorias de tarefa em português,
// com ícones Ionicons. Mantém a chamada real à API e transforma a
// resposta para o domínio do app (tarefas pessoais).
interface TaskCategoryMapping {
  name: string;
  icon: string;
}

const taskCategoryMap: Record<string, TaskCategoryMapping> = {
  laptops: { name: 'Trabalho', icon: 'briefcase-outline' },
  smartphones: { name: 'Estudo', icon: 'book-outline' },
  'skin-care': { name: 'Saúde', icon: 'heart-outline' },
  'sports-accessories': { name: 'Exercício', icon: 'barbell-outline' },
  'home-decoration': { name: 'Casa', icon: 'home-outline' },
  groceries: { name: 'Compras', icon: 'cart-outline' },
  vehicle: { name: 'Transporte', icon: 'car-outline' },
  beauty: { name: 'Pessoal', icon: 'person-outline' },
  furniture: { name: 'Finanças', icon: 'wallet-outline' },
  fragrances: { name: 'Lazer', icon: 'game-controller-outline' },
};

async function translateToPortuguese(text: string): Promise<string> {
  try {
    const response = await translateApi.get<MyMemoryResponse>('/get', {
      params: {
        q: text,
        langpair: 'en|pt-BR',
      },
    });
    const translated = response.data?.responseData?.translatedText;
    if (typeof translated === 'string' && translated.length > 0) {
      return translated;
    }
    return text;
  } catch {
    return text;
  }
}

export async function fetchMotivationalQuote(): Promise<Quote> {
  const response = await api.get<Quote>('/quotes/random');
  const original = response.data;
  const translatedQuote = await translateToPortuguese(original.quote);
  return {
    id: original.id,
    quote: translatedQuote,
    author: original.author,
  };
}

export async function fetchCategories(): Promise<CategoryOption[]> {
  const response = await api.get<DummyCategory[]>('/products/categories');
  return response.data
    .filter((cat) => taskCategoryMap[cat.slug] !== undefined)
    .map((cat) => {
      const mapping = taskCategoryMap[cat.slug];
      return {
        slug: cat.slug,
        name: mapping.name,
        icon: mapping.icon,
      };
    });
}

export default api;
