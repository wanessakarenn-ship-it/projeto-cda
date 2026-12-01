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
