export const ids = { open: 'raposa:abrir', close: 'raposa:fechar' };
const snowflake = /^[0-9]{17,20}$/;
export function ticketTopic(owner) {
  if (!snowflake.test(owner)) throw new TypeError('ID inválido');
  return 'raposa:ticket:' + owner;
}
export function ownerOf(topic) {
  return /^raposa:ticket:([0-9]{17,20})$/.exec(topic ?? '')?.[1] ?? null;
}
export function mayClose(topic, user, manager) {
  const owner = ownerOf(topic);
  return owner !== null && (owner === user || manager);
}
