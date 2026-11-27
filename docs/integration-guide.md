# Guia de integração do protótipo com o launcher Linux

## 1. Limite entre protótipo e sistema

`prototype/` é uma referência interativa estática de apresentação e navegação. Ela usa HTML, CSS, JavaScript sem framework e imagens locais, sem APIs remotas, Node.js, Electron, processo residente ou acesso ao sistema. `python3 -m http.server` serve os arquivos apenas durante a prévia de desenvolvimento; não faz parte da instalação da TV.

Todas as operações de rede, Bluetooth, tela, áudio, relógio, energia, telemetria, instalação e rollback mostradas no protótipo são demonstrações temporárias em memória. Elas não executam comandos, leem o hardware, consultam o canal de atualização, alteram arquivos, abrem o Firefox ou persistem preferências. As estrelas de favoritos também se perdem ao recarregar a página. Este é um limite de segurança intencional, não uma integração incompleta escondida.

O sistema instalado continua sendo o projeto Python/Tkinter existente:

- `launcher.py`: interface Canvas fullscreen; navegação; `launch(i)`, `settings()` e `update_screen()`.
- `updater.py`: consulta do manifesto assinado, verificação SHA-256, substituição atômica e `rollback()` do launcher.
- `instalar.sh`: instala dependências, preserva a sessão XFCE e registra o início automático do launcher.
- `public-key.xml`: chave pública usada para conferir o manifesto. A chave privada nunca pertence ao repositório ou à interface.

Não é necessário converter o sistema operacional para Next.js ou manter um servidor web no computador da TV. A tela pode ser portada para os componentes Tkinter Canvas já usados ou para outra camada gráfica leve, preservando os contratos abaixo.

## 2. Contratos para os adaptadores nativos

A camada visual deve enviar identificadores conhecidos e receber resultados tipados, estados e mensagens localizadas. Estes contratos são uma fronteira de implementação — não stubs conectados ao navegador.

| Contrato | Responsabilidade do adaptador local |
| --- | --- |
| `launchApplication(appId)` | Validar um identificador permitido e abrir o URL mantido no launcher com o Firefox ESR em modo quiosque. |
| `checkForUpdates()` | Chamar a verificação existente de `updater.py` e devolver a versão somente depois da assinatura ser aprovada. |
| `installUpdate(manifest)` | Usar a instalação existente: conferir hash e versão, fazer backup e substituir atomicamente somente o launcher. |
| `rollbackUpdate()` | Acionar `updater.rollback()` após confirmação; nunca apresentar como atualização do Debian. |
| `connectWifi(networkId)` | Solicitar o gerenciador de rede do Linux; validar a rede e não guardar senhas no frontend. |
| `pairBluetoothDevice(deviceId)` | Pedir descoberta/pareamento ao BlueZ e devolver apenas o estado necessário à UI. |
| `changeResolution(mode)` | Validar uma resolução suportada e aplicá-la na sessão gráfica (por exemplo, pelo compositor ou `xrandr`). |
| `changeAudioOutput(deviceId)` | Consultar e selecionar uma saída por meio do servidor de áudio instalado. |
| `getSystemInformation()` | Ler CPU, memória, armazenamento, temperatura e uptime somente enquanto a página de sistema estiver visível, sem polling em repouso. |
| `shutdown()` | Solicitar confirmação final e delegar a um serviço local autorizado; nunca executar shell arbitrário. |
| `restart()` | Reiniciar o dispositivo ou o launcher conforme a ação explicitamente escolhida. |

Uma interface Python futura pode formalizar essas assinaturas em um `Protocol`, com `Result` de sucesso/erro e tipos de domínio como `AppId`, `NetworkId`, `AudioDeviceId` e `UpdateManifest`. A camada visual não deve conhecer comandos de shell nem receber caminhos arbitrários.

## 3. Fluxos que devem manter o comportamento existente

### Abrir aplicações

O atalho do Netflix corresponde à entrada existente em `launcher.py` e foi informado como testado neste hardware com Firefox ESR e Widevine. YouTube, Prime Video e Globoplay também têm URLs configurados no launcher, mas a validação deles neste hardware permanece pendente; a interface diferencia esses estados. O código atual resolve `firefox-esr`/`firefox` e usa `--no-remote --kiosk` com os URLs definidos no próprio launcher. Mantenha esse allowlist, o perfil padrão do Firefox, cookies e Widevine. Não passe URL ou argumentos arbitrários recebidos de uma página web. A tela de carregamento deve aparecer antes da abertura, e o launcher fullscreen deve continuar mapeado por trás para que o retorno do processo recupere a tela inicial.

Disney+, Max, Spotify, Plex e mídia local aparecem como planejados/em desenvolvimento, não como integrações prontas. A disponibilidade de cada serviço precisa ser validada separadamente antes de adicionar um handler. Não imite players ou interfaces proprietárias.

### Atualizações

O painel de atualização é apenas visual. No launcher nativo, mantenha `updater.check()`, `updater.install(manifest)` e `updater.rollback()` como fonte de verdade. O verificador atual baixa manifesto e assinatura do canal configurado, confere a assinatura RSA 3072 com a chave pública, verifica SHA-256 e versão do `launcher.py`, compila o arquivo recebido, cria backup e substitui o launcher atomicamente. Não baixar código indicado pela UI, não instalar pacotes arbitrários, não atualizar a distribuição Debian e não incluir segredos ou chave privada.

Uma implementação de etapas pode expor os estados reais do processo ao Tkinter por uma fila/eventos, sem simular sucesso antes de a verificação e a gravação terem terminado. Em erro de rede, manifesto, assinatura ou hash, preserve o launcher e apresente uma explicação e uma ação segura para voltar.

### Data e hora

Uma hora incorreta pode invalidar HTTPS, Widevine, instalação de pacotes e assinaturas. Configure o sincronizador NTP do Debian e ofereça um caminho manual protegido para a recuperação do relógio de hardware. Não contorne validação TLS, certificados, checksum ou assinatura para ocultar uma hora incorreta. O seletor de fuso do protótipo não altera o fuso do dispositivo.

### Energia e sessão de manutenção

Antes da confirmação de hardware e da sessão de TV, preserve o XFCE e o caminho de recuperação. Ações de desligar, reiniciar, suspender ou alternar de sessão precisam de um adaptador local restrito e de confirmação explícita. O protótipo nunca chama `systemctl`, `sudo`, APIs do navegador para encerrar o equipamento ou qualquer subprocesso.

## 4. Segurança e desempenho

- Não exponha uma API HTTP local sem autenticação/autorização para acionar energia, comandos ou atualização. Preferir chamadas internas entre componentes confiáveis do processo do launcher.
- Se futuramente houver uma ponte entre UI e serviço, permita somente operações enumeradas, valide cada parâmetro no lado nativo, use argumentos separados (sem `shell=True`), timeouts e limites de saída. A UI não fornece nomes de executáveis.
- Nunca colocar credenciais, tokens, senhas de Wi-Fi ou a chave de assinatura nos assets, no JavaScript, nos argumentos de inicialização ou em logs.
- Fazer descoberta de rede, varredura Bluetooth e telemetria sob demanda; não usar timer que atualize hardware quando as respectivas páginas estiverem fechadas.
- Usar as fontes locais e as imagens distribuídas no repositório. Evitar vídeo de fundo, blur grande, canvas contínuo, WebGL, polling ocioso e bibliotecas de animação pesadas.
- Honrar movimento reduzido e garantir que a navegação por foco continue clara sem animações.

## 5. Navegação e validação de portabilidade

A referência cobre início, biblioteca, favoritos temporários, configurações, atualização visual, abertura/erro offline, energia e manutenção. Tab/Shift+Tab percorrem controles nativos; setas movem foco no dock, biblioteca, navegação superior e categorias; Enter ativa e Escape volta/fecha. Cada porta para Tkinter deve preservar foco visível, nomes acessíveis, áreas clicáveis e confirmação/cancelamento nos diálogos.

Validar na resolução física de 1280×720 e 1920×1080, com escala de 100% e em hardware J1800/4 GB. Conferir startup, tempo de retorno do Firefox, sessão persistente, reprodução protegida, foco com teclado Bluetooth, perda de rede, falha de relógio, verificação de assinatura, atualização interrompida e rollback. A inspeção de CPU/memória deve ser feita sem coleta contínua quando as configurações estiverem fechadas.

## 6. Prévia local

A prévia pode ser servida temporariamente pela biblioteca padrão do Python, a partir do diretório `prototype/`. Esse servidor é somente uma conveniência de desenvolvimento; a instalação do launcher continua independente dele. As ações e estados de demonstração não devem ser confundidos com funcionamento no Debian.
