# TaskFlow

Aplicativo mobile de gerenciamento de tarefas pessoais desenvolvido em **React Native + Expo + TypeScript** como entrega da disciplina de Mobile Development da FIAP.

O usuário pode cadastrar, editar, atualizar, mover entre status e remover tarefas, com persistência local em AsyncStorage, consumo de API externa, autenticação simples, navegação por abas e pilha, tema claro/escuro e arquitetura modular com Context API.

---

## Integrantes do grupo

| Nome                          | RM      |
| ----------------------------- | ------- |
| ERICK MOLINA                  | 553852  |
| FELIPE CASTRO SALAZAR         | 553464  |
| MARCELO VIEIRA DE MELO        | 552953  |
| RAYARA AMARO FIGUEIREDO       | 552635  |
| VICTOR RODRIGUES              | 554158  |

---

## Stack utilizada

- React Native 0.81 + Expo 54
- TypeScript (strict + noImplicitAny — sem uso de `any`)
- React Navigation (Native Stack + Bottom Tabs)
- AsyncStorage (`@react-native-async-storage/async-storage`)
- Axios para consumo de API
- @expo/vector-icons (Ionicons)
- react-native-reanimated + react-native-reanimated-dnd (Kanban com drag & drop)
- Context API para estado global

---

## Como rodar

```bash
# 1. instalar dependências
npm install

# 2. iniciar o projeto (Metro bundler)
npm start

# 3. abrir em um dispositivo
npm run android   # Android
npm run ios       # iOS (somente macOS)
npm run web       # Web (preview)
```

> O servidor inicia na porta `3212`. Use o app **Expo Go** para escanear o QR Code, ou pressione `a`/`i`/`w` no terminal.

### Usuários para login (hardcoded)

| Usuário | Senha | Perfil | Tela inicial após login |
| ------- | ----- | ------ | ----------------------- |
| `admin` | `123` | admin  | Configurações           |
| `user`  | `123` | user   | Home                    |

Credenciais inválidas exibem mensagem de erro. A sessão é persistida no AsyncStorage — ao reabrir o app, o usuário continua logado. O logout limpa todos os dados salvos.

---

## Estrutura do projeto

```
src/
  components/         # Componentes reutilizáveis
    CustomButton.tsx
    CustomInput.tsx
    Header.tsx
    TaskCard.tsx
    EmptyState.tsx
    StatusBadge.tsx
    FilterBar.tsx

  screens/            # Telas
    login/LoginScreen.tsx
    home/HomeScreen.tsx
    tasks/
      TaskListScreen.tsx
      TaskFormScreen.tsx
      TaskDetailScreen.tsx
    settings/SettingsScreen.tsx

  routes/             # Navegação
    AppRoutes.tsx        # Stack raiz: Login | Tabs
    TabRoutes.tsx        # Bottom Tabs (Home | Tarefas | Config)
    TaskStackRoutes.tsx  # Stack interno da aba Tarefas

  services/           # APIs externas e armazenamento
    api.ts               # axios + DummyJSON + MyMemory (tradução)
    taskStorage.ts       # AsyncStorage (tasks, auth, theme, treatment)

  context/            # Estado global via Context API
    AuthContext.tsx
    TaskContext.tsx
    ThemeContext.tsx

  hooks/              # Hooks customizados
    useTasks.ts

  types/              # Tipagens
    task.ts
    user.ts
    navigation.ts

  utils/              # Funções utilitárias
    formatDate.ts
    generateId.ts

App.tsx               # Providers (Theme, Auth, Task) + AppRoutes
```

---

## Funcionalidades

### Autenticação
- Tela de Login com usuário e senha
- 2 usuários definidos no código (`admin` e `user`)
- Roteamento por perfil (admin → Configurações, user → Home)
- Sessão persistida no AsyncStorage
- Logout limpa todos os dados

### Tarefas (CRUD completo)
- **Criar** — tela de formulário com título obrigatório, descrição, status, prioridade e categoria (vinda da API)
- **Ler** — lista em formato Kanban (3 colunas por status)
- **Atualizar** — edição completa via formulário e mudança rápida de status arrastando o cartão entre colunas
- **Deletar** — botão na tela de detalhes com `Alert.alert` de confirmação

### Listagem
Cada cartão exibe:
- Título da tarefa
- Status (badge colorido)
- Categoria
- Ícone representando a categoria (vindo da API)
- Prioridade (badge colorido)
- Datas de criação e atualização (na tela de detalhe)

A tela de tarefas oferece **dois modos de visualização** (toggle no topo da tela):
- **Kanban** — três colunas (Pendentes, Em Andamento, Concluídas) com **drag & drop** entre status
- **Lista** — `FlatList` vertical com filtro por status (Todas / Pendentes / Em andamento / Concluídas) usando o componente `FilterBar`

Em ambos os modos é possível filtrar também por **categoria** e **período** (hoje, semana, mês).

### Estados da tarefa
- `pendente`
- `em_andamento`
- `concluida`

### Prioridades
- `baixa`
- `media`
- `alta`

### Persistência local (AsyncStorage)
- Tarefas (`@taskflow:tasks`)
- Sessão do usuário (`@taskflow:auth`)
- Preferência de tema (`@taskflow:theme`)
- Preferência de tratamento (`@taskflow:treatment`)

### Consumo de API
Duas chamadas reais a APIs públicas:
- **DummyJSON `/quotes/random`** — frase motivacional exibida na Home
- **MyMemory Translate** — tradução automática da frase para `pt-BR`
- **DummyJSON `/products/categories`** — lista de categorias usada no formulário (mapeadas para categorias de tarefas em português com ícones Ionicons)

Todas as chamadas têm tratamento de **loading** e **erro** (com botão "Tentar novamente").

### Tema
- Tema **claro** e **escuro**
- Toggle na tela de Configurações
- Preferência salva em AsyncStorage e respeitada ao reabrir o app

### Header
Presente em todas as telas internas, com:
- Título da tela
- Nome do usuário com tratamento (Sr., Sra., Srta.)
- Identificação de perfil (chip ADMIN ou USER)
- Botão de logout

### Configurações
- Visualização de perfil (nome, tipo, username)
- Preferência de tratamento (Sr., Sra., Srta.)
- Alternância de tema (claro/escuro)
- Botão de logout

---

## Arquitetura e boas práticas

- **Separação de responsabilidades**: screens (UI), components (reutilização), services (API/storage), context (estado global), hooks (lógica reutilizável), utils (funções puras), types (tipagens).
- **Tipagem forte**: `strict: true` e `noImplicitAny: true` em `tsconfig.json`. Sem uso de `any`.
- **Navegação tipada**: `TaskStackParamList`, `TabParamList`, `RootStackParamList`.
- **Hook customizado** `useTasks` consolida contadores e filtros.
- **Validação de formulário** com mensagens de erro inline.
- **Confirmação ao excluir** via `Alert.alert`.
- **Feedback visual** durante salvamento e carregamento.
- **Empty states** amigáveis em cada coluna do Kanban.

---

## Vídeo de apresentação

O vídeo demonstrando o app (navegação, CRUD, persistência e API) está incluído no envio via Teams.

---

## Referências

- [React Native](https://reactnative.dev/docs/components-and-apis)
- [Expo](https://docs.expo.dev/)
- [React Navigation](https://reactnavigation.org/)
- [TypeScript](https://www.typescriptlang.org/docs/)
- [DummyJSON](https://dummyjson.com/)
- [MyMemory Translate API](https://mymemory.translated.net/)
