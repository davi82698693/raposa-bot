# 🦊 Raposa Bot | Demonstração de tickets

Projeto de portfólio do Sune. Esta versão demonstra o sistema de tickets do Raposa Bot. Não é o código completo da hospedagem.

1. Uma pessoa com **Gerenciar canais** publica o painel com `/painel-raposa`.
2. O botão **Abrir ticket** cria um canal visível para quem abriu, o bot e administradores.
3. **Encerrar ticket** trava o envio de mensagens para quem abriu e mantém o histórico no próprio canal. Esta demo mantém um canal por pessoa até um administrador arquivar ou remover o canal.

## Testar

Requer Node.js 22 ou superior. Instale com `npm install`. No Discord, use uma aplicação de teste instalada com os escopos `bot` e `applications.commands`. O bot precisa de **Gerenciar canais**, **Gerenciar cargos**, **Ver canal**, **Enviar mensagens** e **Ler histórico de mensagens**. Não precisa de Administrador.

Copie `.env.example` para `.env`, preencha o token privado da sua aplicação e o ID do servidor de teste. Use `npm start`. O comando é registrado apenas nesse servidor. Não publique o `.env`. Use `npm test` para conferir localmente a identificação do ticket e a autorização de encerramento.
