# Nexus TV

Interface de TV leve para Debian, com Firefox em modo quiosque e atualização assinada do launcher.

## Instalação
Copie os arquivos do projeto para uma pasta e, no Debian instalado, execute `bash instalar.sh` como usuário comum. Feche o Firefox antes de abrir `~/.local/bin/nexus-tv`.

## Atualizações
O launcher 0.3.0 verifica o manifesto assinado e o SHA-256, cria um backup e substitui apenas a interface. A chave privada nunca deve ser publicada. A restauração recupera a versão anterior; atualizações do Debian e dependências são separadas.

## Protótipo interativo
`prototype/` contém uma referência visual estática e interativa para a evolução do NEXUS TV OS. Ela não acessa o hardware, a rede ou o atualizador, nem inicia aplicações; as ações do sistema são demonstrativas. O projeto instalado continua independente de Node.js e de um servidor web.

- `docs/integration-guide.md`: limites da prévia e contratos para os adaptadores Linux.
- `docs/design-tokens.json`: cores, tipografia, espaçamento, componentes e movimento.

## Estado
A base 0.3.0 preserva o Firefox em modo quiosque, o perfil existente do usuário e o atualizador assinado. Reprodução, controle remoto, transições e atualização ponta a ponta ainda precisam ser validados no hardware. O XFCE é mantido para recuperação.
