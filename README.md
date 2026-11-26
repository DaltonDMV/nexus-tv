# Nexus TV

Interface de TV leve para Debian, com Firefox em modo quiosque e atualização assinada da interface.

## Instalação
Copie os arquivos do projeto para uma pasta e, no Debian instalado, execute `bash instalar.sh` como usuário comum. Feche o Firefox antes de abrir `~/.local/bin/nexus-tv`.

## Atualizações
A versão 0.2.0 verifica o manifesto RSA/SHA-256 e o hash do launcher, cria um backup e substitui apenas a interface. A chave privada nunca deve ser publicada. O botão de restauração recupera a versão anterior. Atualizações do Debian e dependências são separadas.

## Estado
Protótipo; teste de reprodução, controle remoto e atualização ponta a ponta no hardware ainda pendente. XFCE é mantido para recuperação.
