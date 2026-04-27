// src/services/notificationService.js
// Simula o envio de notificações ao usuário
// Em produção, aqui entraria integração com e-mail (Nodemailer), SMS (Twilio), push, etc.

async function notifyTransactionReceived(data) {
  const { transactionId, userId, amount, description } = data;

  // Simulação de envio de notificação (substitua por e-mail/SMS real se desejar)
  console.log('');
  console.log('╔══════════════════════════════════════════════════╗');
  console.log('║         📬 NOTIFICAÇÃO ENVIADA AO USUÁRIO        ║');
  console.log('╠══════════════════════════════════════════════════╣');
  console.log(`║  Tipo:    Solicitação Recebida                   ║`);
  console.log(`║  Usuário: ${String(userId).padEnd(38)}║`);
  console.log(`║  Valor:   R$ ${String(Number(amount).toFixed(2)).padEnd(35)}║`);
  console.log(`║  Produto: ${String(description || 'N/A').padEnd(38)}║`);
  console.log(`║  ID:      ${String(transactionId).substring(0, 36).padEnd(38)}║`);
  console.log('║                                                  ║');
  console.log('║  Mensagem: Recebemos sua solicitação de          ║');
  console.log('║  pagamento e estamos processando!                ║');
  console.log('╚══════════════════════════════════════════════════╝');
  console.log('');
}

async function notifyTransactionConfirmed(data) {
  const { transactionId, userId, amount, description } = data;

  console.log('');
  console.log('╔══════════════════════════════════════════════════╗');
  console.log('║       ✅ NOTIFICAÇÃO ENVIADA AO USUÁRIO          ║');
  console.log('╠══════════════════════════════════════════════════╣');
  console.log(`║  Tipo:    Pagamento Confirmado                   ║`);
  console.log(`║  Usuário: ${String(userId).padEnd(38)}║`);
  console.log(`║  Valor:   R$ ${String(Number(amount).toFixed(2)).padEnd(35)}║`);
  console.log(`║  Produto: ${String(description || 'N/A').padEnd(38)}║`);
  console.log(`║  ID:      ${String(transactionId).substring(0, 36).padEnd(38)}║`);
  console.log('║                                                  ║');
  console.log('║  Mensagem: Seu pagamento foi confirmado!         ║');
  console.log('║  Obrigado por comprar na CompreFácil 🛍️          ║');
  console.log('╚══════════════════════════════════════════════════╝');
  console.log('');
}

module.exports = { notifyTransactionReceived, notifyTransactionConfirmed };
