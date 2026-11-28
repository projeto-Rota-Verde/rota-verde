<?php
// Só aceita envio pelo formulário (POST)
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    header("Location: ../index.html");
    exit;
}

// 1. Pega os dados e limpa (o ?? '' evita erro se o campo não vier)
$nome     = trim(strip_tags($_POST['nome'] ?? ''));
$email    = trim($_POST['email'] ?? '');
$assunto  = trim(strip_tags($_POST['assunto'] ?? ''));
$mensagem = trim(strip_tags($_POST['mensagem'] ?? ''));

// Tira quebras de linha do nome (impede injeção de cabeçalho no e-mail)
$nome = preg_replace('/[\r\n]+/', ' ', $nome);

// 2. Confere se está tudo certo (inclui validar o formato do e-mail)
if ($nome === '' || $mensagem === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo "<script>alert('Por favor, preencha nome, e-mail válido e mensagem.'); window.history.back();</script>";
    exit;
}

// 3. Nomes bonitos dos assuntos
$assuntos = [
    'sugestao'        => 'Sugestão',
    'duvida'          => 'Dúvida',
    'cadastrar'       => 'Cadastrar coletor',
    'cadastrar-ponto' => 'Cadastrar ponto de coleta',
];
$assuntoTexto = $assuntos[$assunto] ?? 'Contato';

// 4. Monta o e-mail
$para      = "proj.rotaverde@gmail.com";        // e-mail que recebe
$remetente = "contato@SEUDOMINIO.com.br";       // TROCAR: e-mail do domínio da sua hospedagem
$titulo    = "Novo contato do site: " . $assuntoTexto;

$corpo  = "Você recebeu uma nova mensagem do site Rota Verde.\n\n";
$corpo .= "Nome: " . $nome . "\n";
$corpo .= "E-mail: " . $email . "\n";
$corpo .= "Assunto: " . $assuntoTexto . "\n\n";
$corpo .= "Mensagem:\n" . $mensagem . "\n";

// Cabeçalhos: quem envia é o seu domínio; a resposta vai para a pessoa
$cabecalhos  = "From: Site Rota Verde <" . $remetente . ">\r\n";
$cabecalhos .= "Reply-To: " . $email . "\r\n";
$cabecalhos .= "MIME-Version: 1.0\r\n";
$cabecalhos .= "Content-Type: text/plain; charset=UTF-8\r\n";   // acentos certos

// 5. Envia (o assunto também precisa ser codificado por causa dos acentos)
if (mail($para, mb_encode_mimeheader($titulo, 'UTF-8'), $corpo, $cabecalhos)) {
    echo "<script>alert('Mensagem enviada com sucesso! Entraremos em contato em breve.'); window.location.href='../index.html#contato';</script>";
} else {
    echo "<script>alert('Ocorreu um erro ao enviar. Tente novamente mais tarde.'); window.history.back();</script>";
}
?>