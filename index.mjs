import {
  ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType, Client,
  Events, GatewayIntentBits, MessageFlags, PermissionFlagsBits as P, SlashCommandBuilder,
} from 'discord.js';
import { ids, ticketTopic, ownerOf, mayClose } from './ticket.mjs';

const { DISCORD_TOKEN, DISCORD_GUILD_ID } = process.env;
if (!DISCORD_TOKEN || !/^\d{17,20}$/.test(DISCORD_GUILD_ID ?? '')) {
  console.error('Configure DISCORD_TOKEN e DISCORD_GUILD_ID no arquivo .env.');
  process.exit(1);
}
const client = new Client({ intents: [GatewayIntentBits.Guilds], allowedMentions: { parse: [] } });
const busy = new Set();
const row = (id, text, style) => new ActionRowBuilder().addComponents(
  new ButtonBuilder().setCustomId(id).setLabel(text).setStyle(style)
);
const panel = new SlashCommandBuilder().setName('painel-raposa')
  .setDescription('Publica o painel de tickets do Raposa Bot.')
  .setDefaultMemberPermissions(P.ManageChannels);
const quiet = content => ({ content, flags: MessageFlags.Ephemeral });
client.once(Events.ClientReady, async () => {
  try {
    const guild = await client.guilds.fetch(DISCORD_GUILD_ID);
    await guild.commands.create(panel.toJSON());
    console.log('Raposa Bot pronto no servidor de testes.');
  } catch (error) {
    console.error('Não foi possível registrar o comando.', error.code ?? error.name);
    client.destroy();
    process.exitCode = 1;
  }
});
client.on(Events.InteractionCreate, async i => {
  if (i.guildId !== DISCORD_GUILD_ID) return;
  try {
    if (i.isChatInputCommand() && i.commandName === panel.name) {
      if (!i.memberPermissions?.has(P.ManageChannels)) return await i.reply(quiet('Você não pode publicar o painel.'));
      return await i.reply({
        content: '**🦊 Raposa Bot | Suporte**\nClique abaixo para abrir um ticket privado.',
        components: [row(ids.open, 'Abrir ticket', ButtonStyle.Primary)],
      });
    }
    if (!i.isButton() || !Object.values(ids).includes(i.customId)) return;
    await i.deferReply({ flags: MessageFlags.Ephemeral });
    if (i.customId === ids.close) {
      const manager = i.memberPermissions?.has(P.ManageChannels) === true;
      if (!i.channel?.permissionOverwrites || !mayClose(i.channel.topic, i.user.id, manager)) {
        return await i.editReply('Você não pode encerrar este ticket.');
      }
      await i.channel.permissionOverwrites.edit(ownerOf(i.channel.topic), { SendMessages: false });
      await i.message.edit({ components: [] });
      return await i.editReply('Ticket encerrado. O histórico fica neste canal.');
    }
    const owner = i.user.id;
    if (busy.has(owner)) return await i.editReply('Seu ticket já está sendo aberto.');
    busy.add(owner);
    try {
      const channels = await i.guild.channels.fetch();
      const existing = channels.find(ch => ch?.type === ChannelType.GuildText && ownerOf(ch.topic) === owner);
      if (existing) return await i.editReply('Você já tem um ticket registrado: ' + existing);
      const channel = await i.guild.channels.create({
        name: 'ticket-' + owner.slice(-8), type: ChannelType.GuildText, topic: ticketTopic(owner),
        permissionOverwrites: [
          { id: i.guild.id, deny: [P.ViewChannel] },
          { id: owner, allow: [P.ViewChannel, P.SendMessages, P.ReadMessageHistory] },
          { id: client.user.id, allow: [P.ViewChannel, P.SendMessages, P.ReadMessageHistory, P.ManageChannels, P.ManageRoles] },
        ],
      });
      await channel.send({
        content: 'Conte aqui como podemos ajudar. Administradores do servidor podem acessar este canal.',
        components: [row(ids.close, 'Encerrar ticket', ButtonStyle.Danger)],
      });
      await i.editReply('Seu ticket: ' + channel);
    } finally {
      busy.delete(owner);
    }
  } catch (error) {
    console.error('Não foi possível concluir a interação.', error.code ?? error.name);
    const message = 'Não consegui concluir a ação. Confira as permissões do bot.';
    if (i.deferred || i.replied) await i.editReply(message).catch(() => {});
    else await i.reply(quiet(message)).catch(() => {});
  }
});
client.login(DISCORD_TOKEN).catch(error => {
  console.error('Não foi possível conectar o bot.', error.code ?? error.name);
  process.exitCode = 1;
});
