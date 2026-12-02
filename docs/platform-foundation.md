# CDA — Performance & People Intelligence

Projeto integrador full stack para ciclos de desempenho, competências, metas, avaliação e desenvolvimento profissional. Evolução proposta: plataforma modular de gestão de pessoas, com revisão humana e rastreabilidade.

## Fundação (PR de segurança, não liberar ainda)
- JWT HS256 com emissor, audiência, expiração e segredo obrigatório; perfil consultado no banco.
- Rotas públicas limitadas a health e login; rotas operacionais temporariamente restritas a ADMIN até autorização por objeto.
- CORS por origens explícitas; limite de corpo; seed destrutivo bloqueado por padrão.
- A restrição temporária impede gestores e colaboradores de usar módulos operacionais. Não mesclar antes de implementar e testar autorização por colaborador, equipe, ciclo e avaliador.
- Login e /me devem ser testados para todos os perfis; invalidar tokens antigos e trocar credenciais de demonstração onde existirem.
- Não executar seed em bancos com dados reais.

## Roadmap e critérios de aceite
1. Segurança: testes negativos de token, RBAC, acesso horizontal, rate limiting, cadastro com hash, revisão de respostas e proteção contra exposição de dados.
2. Multiempresa: organização, associação de usuários, escopo obrigatório por tenant, migrações versionadas e testes de isolamento.
3. UX: componentes acessíveis, navegação por perfil, estados de erro/carregamento, responsividade.
4. Performance: estados do ciclo, critérios e pesos versionados, avaliações 90/180/360, evidências, metas vinculadas a participantes e calibração.
5. Desenvolvimento: PDI, feedback contínuo, trilhas, Nine Box e revisão humana.
6. Analytics: relatórios agregados, privacidade, exportação autorizada e histórico.
7. IA assistiva: resumo de evidências e sugestões revisáveis; sem decisões automatizadas sobre pessoas.
8. Homologação: CI, testes de integração/E2E, backups restauráveis, observabilidade, privacidade e documentação.

A stack atual permanece. Nenhuma migração ou deploy é autorizada por este documento. Dados de demonstração devem ser sintéticos.

## Diagnóstico do dashboard administrativo
- Frontend consultava GET /admin/stats sem rota correspondente no backend; falhas eram exibidas como zeros.
- Adicionada rota protegida ADMIN com contagens reais e percentual de colaboradores ativos vinculados a usuários (N/A sem colaboradores). Não é uma medida geral de integridade.
- Consulta de referência no banco: 1 ciclo, 0 competências, 2 colaboradores ativos, 0 vinculados. Nenhum dado alterado.
- UI diferencia falha de consulta de zero real e oferece nova tentativa.
- Aceite pendente: 401 sem token, 403 perfil não ADMIN, 200 ADMIN com valores consistentes, 503 em falha do banco, teste frontend e build. Não publicar esta branch antes de resolver autorização granular.

## Incremento de avaliações e Nine Box
Rotas específicas autenticadas anteriores ao CRUD ADMIN-only: liderados, ciclos ativos, avaliação de gestor, liderança e autoavaliação, Nine Box por equipe. Gravação transacional de notas normalizadas 0–10, pesos do catálogo, participante e avaliador vinculados, bloqueio de duplicidade. Critérios necessários: Entregas, Comportamento, Suporte da liderança, Clareza da liderança. Sem alteração de banco nesta etapa. Formulários de gestor/liderança selecionam ciclo; autoavaliação ainda precisa de interface. Nine Box não substitui erro por mocks; cálculo de potencial independente ainda pendente. Demais rotas continuam restritas e não homologadas.

## Incremento visual e dashboard de gestão
- Cabeçalho contextual sem navegação duplicada ou ações sem implementação; sidebar compacta; identificação explícita de ambiente demonstrativo.
- Dashboard de gestão consulta liderados e Nine Box, seleciona ciclo com resultados e calcula médias em escala 0–10 convertida para percentual; ausência de dados e erro não são confundidos com zero. Competências não são apresentadas como medida independente de potencial.
- Base Supabase verificada: 36 pessoas e contas sintéticas (6 gestores), 6 cargos, 12 competências, 3 novos ciclos, 108 participações, 48 metas, 60 avaliações, 120 notas, 60 Nine Box, 18 trilhas. Administrador preservado. Senhas de contas fictícias aleatórias; acesso demonstrativo ainda deve ser configurado. Script de população não versionado nesta rodada.
- Build, validação visual e testes de integração pendentes.

## Carreira e desenvolvimento
Implementada página /carreira e API de trilhas com leitura por escopo, vínculo de planos publicados e transições LIBERADO → EM_ANDAMENTO → CONCLUIDO por administrador ou gestor da equipe. Colaborador consulta a própria trilha. Usa tabelas existentes, sem migração. PDI por ações individuais, feedback e objetivos ainda não implementados. Testes de build, permissões e integração pendentes.
