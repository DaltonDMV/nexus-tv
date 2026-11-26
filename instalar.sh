#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
if [ "$(id -u)" = 0 ]; then echo "Execute como usuário normal, sem sudo."; exit 1; fi
if ! grep -qi debian /etc/os-release; then echo "Este instalador é para Debian."; exit 1; fi
sudo apt-get update
sudo apt-get install -y --no-install-recommends python3-tk openssl ca-certificates
command -v firefox-esr >/dev/null || command -v firefox >/dev/null || sudo apt-get install -y firefox-esr
mkdir -p "$HOME/.local/share/nexus-tv" "$HOME/.config/autostart" "$HOME/.local/bin"
install -m 644 launcher.py updater.py public-key.xml "$HOME/.local/share/nexus-tv/"
cat > "$HOME/.local/bin/nexus-tv" <<'EOF'
#!/bin/sh
exec python3 "$HOME/.local/share/nexus-tv/launcher.py"
EOF
chmod +x "$HOME/.local/bin/nexus-tv"
cat > "$HOME/.config/autostart/nexus-tv.desktop" <<EOF
[Desktop Entry]
Type=Application
Name=Nexus TV
Exec=$HOME/.local/bin/nexus-tv
Terminal=false
OnlyShowIn=XFCE;
EOF
echo "Instalação concluída. Feche o Firefox antes do teste."
echo "Para abrir: $HOME/.local/bin/nexus-tv"
echo "Para desativar início automático: rm ~/.config/autostart/nexus-tv.desktop"
