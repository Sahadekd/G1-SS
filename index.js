const crypto = require('crypto');

// GERAR PAR DE CHAVES (RSA)
function gerarParChaves() {
  return crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
  });
}

//CRIPTO SIMÉTRICA
function gerarChaveAES() {
  return {
    chave: crypto.randomBytes(32),
    iv: crypto.randomBytes(16),
  };
}

function criptografarAES(texto, chave, iv) {
  const cipher = crypto.createCipheriv('aes-256-cbc', chave, iv);
  let criptografado = cipher.update(texto, 'utf8', 'hex');
  criptografado += cipher.final('hex');
  return criptografado;
}

function descriptografarAES(texto, chave, iv) {
  const decipher = crypto.createDecipheriv('aes-256-cbc', chave, iv);
  let decifrado = decipher.update(texto, 'hex', 'utf8');
  decifrado += decipher.final('utf8');
  return decifrado;
}

// HASH e ASSINATURA
function assinarMensagem(mensagem, chavePrivada) {
  const sign = crypto.createSign('RSA-SHA256');
  sign.update(mensagem);
  sign.end();
  return sign.sign(chavePrivada, 'hex');
}

function verificarAssinatura(mensagem, assinatura, chavePublica) {
  const verify = crypto.createVerify('RSA-SHA256');
  verify.update(mensagem);
  verify.end();
  return verify.verify(chavePublica, assinatura, 'hex');
}


// TROCA DE CHAVE (RSA)
function criptografarChaveAES(chaveAES, chavePublica) {
  return crypto.publicEncrypt(chavePublica, chaveAES);
}

function descriptografarChaveAES(chaveCriptografada, chavePrivada) {
  return crypto.privateDecrypt(chavePrivada, chaveCriptografada);
}

// SIMULAÇÃO 

// 🔹 Gerando chaves dos setores
const remetente = gerarParChaves();
const destinatario = gerarParChaves();

// Documento
const documento = "Contrato confidencial: salário R$5000";

// ENVIO

// 1. Gera chave AES
const { chave, iv } = gerarChaveAES();

// 2. Criptografa documento
const docCriptografado = criptografarAES(documento, chave, iv);

// 3. Assina documento
const assinatura = assinarMensagem(documento, remetente.privateKey);

// 4. Criptografa chave AES com chave pública do destinatário
const chaveCriptografada = criptografarChaveAES(chave, destinatario.publicKey);

console.log("\n📤 ENVIO:");
console.log("Documento criptografado:", docCriptografado);
console.log("\n Assinatura:", assinatura);

/// RECEBIMENTO

// 1. Recupera chave AES
const chaveAES = descriptografarChaveAES(chaveCriptografada, /*remetente*/ destinatario.privateKey);

// 2. Descriptografa documento
const docOriginal = descriptografarAES(docCriptografado, chaveAES, iv); ///+ "alterado";

// 3. Verifica assinatura
const assinaturaValida = verificarAssinatura(
  docOriginal,
  assinatura,
  remetente.publicKey
);

console.log("\n📥 RECEBIMENTO:");
console.log("Documento original:", docOriginal);
console.log("\n Assinatura válida?", assinaturaValida);

// ARMAZENAMENTO

// Simulando salvar criptografado
const armazenamento = criptografarAES(documento, chave, iv);

// Recuperando
const recuperado = descriptografarAES(armazenamento, chave, iv);

console.log("\n💾 ARMAZENAMENTO:");
console.log("Arquivo salvo criptografado:", armazenamento);
console.log("\n Arquivo recuperado:", recuperado);