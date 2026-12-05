# Site-de-tarefas-Bora-Fazer!
Trabalho de faculdade, para a criação de um site em HTML, CSS e JavaScript. 

Bora Fazer!

Um planner simples para organizar tarefas, definir prazos e acompanhar pequenas conquistas. O projeto foi feito com HTML, CSS e JavaScript, sem bibliotecas obrigatórias.

## O que o site faz

- Permite criar tarefas com data e hora de início e finalização.
- Permite marcar tarefas como importantes com a estrela.
- Separa a lista em **Todas**, **A concluir**, **Concluídas** e **Importante!**.
- Permite concluir, reabrir ou excluir tarefas.
- Mostra o total de tarefas, quantas faltam, quantas foram concluídas e o progresso do dia.
- Exibe um gráfico com a quantidade de tarefas concluídas em cada um dos últimos sete dias.
- Adapta o layout a celulares e computadores.

## Arquivos do projeto

- **`esqueleto.html`** — estrutura da página. Usa elementos semânticos como `header`, `nav`, `main`, `section` e `footer`.
- **`estilo.css`** — cores, tipografia, layout responsivo, efeitos visuais e animação da carta.
- **`letsdoit.js`** — validação do formulário, criação e atualização de tarefas, filtros, totais, gráfico e armazenamento da sessão.
- **`README.md`** — explicação do projeto e instruções para executá-lo e publicá-lo.

### Como funciona o JavaScript

Cada tarefa é um objeto com campos como título, datas, horários, importância, estado de conclusão e data em que foi concluída. O JavaScript mantém esses objetos em uma lista, redesenha a lista na página quando algo muda e atualiza os contadores.

Quando uma tarefa é concluída, o código registra a data. O gráfico agrupa esses registros por dia e desenha a série dos últimos sete dias em SVG, sem precisar de uma biblioteca de gráficos.

As tarefas usam `sessionStorage`: permanecem ao recarregar a mesma aba e são apagadas quando a sessão da aba termina. O site não tem login, servidor ou sincronização entre dispositivos.

## Histórico do desenvolvimento

1. **Piloto:** primeira versão chamada *Para Fazer!*, com formulário de tarefas, duração estimada, importância, resumo e armazenamento no navegador.
2. **Atualização 1:** mudança do nome para *Bora Fazer!*, simplificação do formulário para datas e horários, filtro de tarefas importantes, ajustes no rodapé e primeiro efeito animado no cartão.
3. **Atualização 2:** inclusão do gráfico semanal e experimentação com o giro completo do cartão.
4. **Atualização 3:** criação de uma área fixa de interação para que mover o cursor sobre a carta não reinicie o giro; o gráfico foi colocado ao lado da lista.
5. **Atualização 4:** giro limitado a 180°, com o nome legível no verso e um único giro por entrada do cursor.
