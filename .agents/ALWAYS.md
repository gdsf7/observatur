<!-- Este arquivo é destilado de `_canonical/universal/` e `_canonical/stacks/<stack>/`.
     Para contexto completo, consulte `.agents/rules/` e `.agents/skills/`.
     Regras aqui são as que precisam ser vigiadas SEMPRE, sem exceção, independente de
     contexto de sessão. -->

# ALWAYS

1. **Nunca inventar nome de coluna ou tabela.** Leia o dicionário de dados/schema do projeto antes de escrever qualquer query, migration ou model.

2. **Nunca citar skill, subagente, ferramenta de IA ou processo de review na mensagem de commit.** O histórico do repositório é artefato técnico do produto, não log de qual skill produziu o quê.

3. **Ordenação/filtro dinâmico só passa por whitelist estrita de colunas permitidas.** Nunca interpolar valor de request em SQL — sempre query parametrizada.

4. **Autorização é sempre verificada no servidor.** Nunca confiar em um check que só acontece no frontend; uma rota não linkada na UI não é uma rota protegida.

5. **Segredo, credencial e PII nunca vazam para o cliente nem para um log**, nem incidentalmente. Passe só o que a UI de fato renderiza.

6. **Nunca marcar uma tarefa como concluída sem rodar o sanity check do projeto e ver passar.** O comando exato é definido no `git-workflow.md`/`backend.md` do projeto — a exigência de rodar e ver passar é o que nunca muda.

7. **Zero clutter: nenhum arquivo órfão, log temporário ou dump na raiz do projeto.** Checar também arquivos untracked (`git status` sozinho pode não pegar tudo) antes de considerar o trabalho terminado.

8. **Conventional Commits (`tipo(escopo): título`).** Confirmação: **automático, sem pedir OK**
   (confirmado em `.agents/rules/git-workflow.md`). Idioma da mensagem: **Inglês, sempre**
   (declarado explicitamente em `git-workflow.md` deste projeto).

9. **Toda escrita que toca mais de uma tabela é transacional e atômica.** Nenhuma exceção engolida dentro de uma transação sem re-lançar — senão o rollback automático não acontece.

10. **Eager loading é obrigatório onde o projeto usa um ORM com esse padrão — N+1 é violação, não otimização opcional.** Nunca acessar uma relação dentro de um loop sem carregá-la antes.

11. **Dark mode: todo componente novo precisa do par claro/escuro**, onde o projeto trata isso como regra invariante — confirmado nos projetos deste monorepo como padrão estabelecido, não opcional.

12. **Ferramenta de IA que escreve, muta ou deleta exige human-in-the-loop.** Só ferramentas de leitura podem rodar de forma autônoma; qualquer ação de escrita retorna uma proposta para aprovação explícita do usuário, nunca executa direto.
