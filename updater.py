"""Nexus TV: signed updates, restricted to the launcher."""
import ast, base64, hashlib, json, os, re, shutil, subprocess, tempfile
from pathlib import Path
from urllib.request import urlopen
from xml.etree import ElementTree
BASE = Path(__file__).resolve().parent
CHANNEL = "https://raw.githubusercontent.com/DaltonDMV/nexus-tv/main/"
APP = BASE / "launcher.py"
BACKUP = BASE / "launcher.previous.py"
def version(data):
    tree = ast.parse(data)
    for node in tree.body:
        if isinstance(node, ast.Assign) and any(isinstance(t, ast.Name) and t.id == "VERSION" for t in node.targets):
            value = ast.literal_eval(node.value)
            if isinstance(value, str) and re.fullmatch(r"[0-9]+\.[0-9]+\.[0-9]+", value):
                return tuple(map(int,value.split(".")))
    raise ValueError("Versão inválida.")
def fetch(name,limit):
    with urlopen(CHANNEL+name,timeout=12) as response:
        if not response.geturl().startswith("https://raw.githubusercontent.com/"):
            raise ValueError("Origem inesperada.")
        data=response.read(limit+1)
    if len(data)>limit: raise ValueError("Arquivo excede limite.")
    return data
def der(tag,data):
    n=len(data)
    length=bytes([n]) if n<128 else bytes([128+(n.bit_length()+7)//8])+n.to_bytes((n.bit_length()+7)//8,"big")
    return bytes([tag])+length+data
def pem():
    xml=ElementTree.fromstring((BASE/"public-key.xml").read_bytes())
    def integer(name):
        data=base64.b64decode(xml.findtext(name),validate=True).lstrip(b"\0") or b"\0"
        if data[0]&128: data=b"\0"+data
        return der(2,data)
    key=der(48,integer("Modulus")+integer("Exponent"))
    return b"-----BEGIN RSA PUBLIC KEY-----\n"+base64.encodebytes(key)+b"-----END RSA PUBLIC KEY-----\n"
def verify_manifest(raw,sig):
    with tempfile.TemporaryDirectory() as tmp:
        folder=Path(tmp)
        for name,data in [("pub.pem",pem()),("manifest.json",raw),("manifest.sig",sig)]:
            (folder/name).write_bytes(data)
        result=subprocess.run(["openssl","dgst","-sha256","-verify",str(folder/"pub.pem"),"-signature",str(folder/"manifest.sig"),str(folder/"manifest.json")],capture_output=True,timeout=10)
        if result.returncode: raise ValueError("Assinatura inválida; atualização recusada.")
    manifest=json.loads(raw)
    v=manifest.get("version","")
    h=manifest.get("sha256","")
    if not re.fullmatch(r"[0-9]+\.[0-9]+\.[0-9]+",v) or not re.fullmatch(r"[0-9a-f]{64}",h): raise ValueError("Manifesto inválido.")
    return manifest
def check():
    raw=fetch("manifest.json",8192)
    sig=base64.b64decode(fetch("manifest.sig.b64",4096).strip(),validate=True)
    manifest=verify_manifest(raw,sig)
    if tuple(map(int,manifest["version"].split(".")))<=version(APP.read_bytes()): return None
    return manifest
def atomic(path,data):
    fd,tmp=tempfile.mkstemp(dir=path.parent,prefix=".nexus-")
    try:
        with os.fdopen(fd,"wb") as f:
            f.write(data); f.flush(); os.fsync(f.fileno())
        os.replace(tmp,path)
    finally:
        if os.path.exists(tmp): os.unlink(tmp)
def install(manifest):
    data=fetch("launcher.py",512*1024)
    if hashlib.sha256(data).hexdigest()!=manifest["sha256"]: raise ValueError("Checksum incorreto.")
    if version(data)!=tuple(map(int,manifest["version"].split("."))): raise ValueError("Versão não corresponde.")
    compile(data,str(APP),"exec")
    old=APP.read_bytes()
    if version(data)<=version(old): raise ValueError("Versão não é mais recente.")
    atomic(BACKUP,old)
    atomic(APP,data)
def rollback():
    if not BACKUP.exists(): raise ValueError("Não há versão anterior.")
    data=BACKUP.read_bytes()
    compile(data,str(APP),"exec")
    atomic(APP,data)
