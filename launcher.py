#!/usr/bin/env python3
import tkinter as tk
from tkinter import messagebox
import subprocess, time, shutil, sys, os, threading, queue
import updater
VERSION = "0.3.0"
BG="#101522"
FG="#f4f6fc"
MUTED="#a1acc2"
ACCENT="#8ea8ff"
APPS=[
    ("Netflix","N","#e50914","https://www.netflix.com/browse"),
    ("YouTube","▶","#ff3030","https://www.youtube.com/tv"),
    ("Prime Video","prime","#39b9ef","https://www.primevideo.com/"),
    ("Globoplay","play","#ff639c","https://globoplay.globo.com/"),
    ("Atualizações","↻",ACCENT,"updates"),
    ("Configurações","⚙",ACCENT,"settings"),
    ("Desligar","⏻","#f6a1a1","power"),
]
root=tk.Tk()
root.title("NEXUS TV "+VERSION)
root.configure(bg=BG,cursor="")
root.attributes("-fullscreen",True)
canvas=tk.Canvas(root,bg=BG,highlightthickness=0)
canvas.pack(fill="both",expand=True)
selected=0
child=None
loading=False
busy=False
cards=[]
focus_outlines=[]
animation=0
draw_job=None
status="Escolha um aplicativo para começar."
def rounded(x1,y1,x2,y2,r,**kwargs):
    points=[x1+r,y1,x2-r,y1,x2,y1,x2,y1+r,x2,y2-r,x2,y2,x2-r,y2,x1+r,y2,x1,y2,x1,y2-r,x1,y1+r,x1,y1]
    return canvas.create_polygon(points,smooth=True,splinesteps=12,**kwargs)
def text(x,y,value,size,color=FG,weight="normal",anchor="w",tags=()):
    return canvas.create_text(x,y,text=value,font=("DejaVu Sans",max(9,int(size)),weight),fill=color,anchor=anchor,tags=tags)
def layout():
    global cards,focus_outlines
    focus_outlines=[]
    canvas.delete("all")
    w=max(canvas.winfo_width(),320); h=max(canvas.winfo_height(),240)
    s=max(.55,min(w/1280,h/720))
    left=max(24,int(w*.075)); right=w-left
    text(left,h*.09,"NEXUS",31*s,FG,"bold")
    text(left+112*s,h*.09,"TV",31*s,ACCENT,"bold")
    text(right,h*.09,time.strftime("%H:%M"),23*s,FG,"bold","e",("clock",))
    text(right,h*.135,time.strftime("%d/%m/%Y"),11*s,MUTED,"normal","e")
    canvas.create_line(left,h*.18,right,h*.18,fill="#27334a")
    text(left,h*.24,"O que vamos assistir?",29*s,FG,"bold")
    text(left,h*.30,"Seus favoritos, em um só lugar.",15*s,MUTED)
    cols=4; gap=18*s
    cw=min(245*s,(right-left-gap*(cols-1))/cols)
    ch=min(130*s,h*.19)
    start=h*.37
    cards=[]
    for i,(name,logo,color,url) in enumerate(APPS):
        x=left+(i%cols)*(cw+gap); y=start+(i//cols)*(ch+gap+22*s)
        focused=i==selected
        tag="card"+str(i)
        outline=ACCENT if focused else "#26334b"
        focus_outlines.append(rounded(x-3,y-3,x+cw+3,y+ch+3,16*s,fill=outline,outline="",tags=(tag,)))
        rounded(x,y,x+cw,y+ch,14*s,fill="#263651" if focused else "#1a2335",outline="",tags=(tag,))
        text(x+cw/2,y+ch*.44,logo,(37 if len(logo)==1 else 25)*s,color,"bold","center",(tag,))
        text(x+cw/2,y+ch*.78,name,15*s,FG if focused else "#d3dbea","bold" if focused else "normal","center",(tag,))
        cards.append((x,y,x+cw,y+ch))
        canvas.tag_bind(tag,"<Button-1>",lambda e,i=i: launch(i))
    text(left,h*.92,status,13*s,MUTED)
    text(right,h*.92,"v"+VERSION,12*s,MUTED,"normal","e")
    if loading:
        rounded(w*.31,h*.40,w*.69,h*.60,18*s,fill="#0b101a",outline=ACCENT,tags=("loading",))
        text(w*.5,h*.48,"Abrindo "+APPS[selected][0]+"…",22*s,FG,"bold","center",("loading",))
        text(w*.5,h*.54,"Aguarde alguns instantes",13*s,MUTED,"normal","center",("loading","loading_hint"))
def redraw():
    global draw_job,animation
    draw_job=None
    layout()
    animation+=1
    token=animation
    if not loading and focus_outlines:
        item=focus_outlines[selected]
        def frame(n):
            if token!=animation or child or busy or not canvas.type(item): return
            colors=["#647aa8","#809be0",ACCENT]
            canvas.itemconfigure(item,fill=colors[n])
            if n<2: root.after(35,lambda:frame(n+1))
        frame(0)
def schedule_draw(event=None):
    global draw_job
    if draw_job is None: draw_job=root.after(25,redraw)
def move(dx,dy):
    global selected,status
    if child or busy: return "break"
    row,col=divmod(selected,4)
    if dy: selected=min((1-row)*4+col,len(APPS)-1)
    elif dx:
        count=min(4,len(APPS)-row*4)
        selected=row*4+(col+dx)%count
    status="Escolha um aplicativo para começar."
    schedule_draw()
    return "break"
def hover(event):
    global selected
    if child or busy: return
    for i,(x,y,x2,y2) in enumerate(cards):
        if x<=event.x<=x2 and y<=event.y<=y2 and selected!=i:
            selected=i; schedule_draw(); break
def tick():
    canvas.itemconfigure("clock",text=time.strftime("%H:%M"))
    root.after(1000,tick)
def settings():
    options=[("Rede","nm-connection-editor"),("Bluetooth","blueman-manager"),("Tela","xfce4-display-settings"),("Áudio","pavucontrol"),("Configurações do Debian","xfce4-settings-manager")]
    win=tk.Toplevel(root); win.title("Configurações"); win.configure(bg=BG); win.transient(root); win.geometry("600x480"); win.grab_set()
    tk.Label(win,text="Configurações",font=("Sans",25,"bold"),fg=FG,bg=BG).pack(pady=20)
    def open_tool(cmd):
        exe=shutil.which(cmd)
        if not exe:
            messagebox.showinfo("Nexus TV","Este recurso não está instalado.",parent=win); return
        win.destroy()
        subprocess.Popen([exe])
    for name,cmd in options:
        tk.Button(win,text=name,command=lambda cmd=cmd:open_tool(cmd),font=("Sans",15),width=28).pack(pady=4)
    tk.Button(win,text="Voltar",command=win.destroy,font=("Sans",15),width=28).pack(pady=10)
    win.bind("<Escape>",lambda e:win.destroy())
def update_screen():
    win=tk.Toplevel(root)
    win.title("Atualizações")
    win.configure(bg="#101522")
    win.attributes("-fullscreen",True)
    win.transient(root)
    win.configure(cursor="")
    win.grab_set()
    tk.Label(win,text="Atualização do sistema",font=("Sans",28,"bold"),fg="white",bg="#101522").pack(pady=(60,15))
    tk.Label(win,text="Versão instalada: "+VERSION,font=("Sans",18),fg="#aab9cf",bg="#101522").pack()
    msg=tk.Label(win,text="Verifique se há uma nova versão.",wraplength=750,font=("Sans",16),fg="white",bg="#101522")
    msg.pack(pady=25)
    q=queue.Queue()
    state={"manifest":None,"busy":False}
    controls=[]
    def start(task,kind):
        if state["busy"]: return
        state["busy"]=True
        for b in controls: b.config(state="disabled")
        msg.config(text="Aguarde...")
        def worker():
            try: q.put((kind,task(),None))
            except Exception as exc: q.put((kind,None,str(exc)))
        threading.Thread(target=worker,daemon=True).start()
    def restart():
        win.destroy()
        os.execv(sys.executable,[sys.executable,os.path.abspath(__file__)])
    def poll():
        try: kind,result,error=q.get_nowait()
        except queue.Empty:
            if win.winfo_exists(): win.after(100,poll)
            return
        state["busy"]=False
        for b in controls: b.config(state="normal")
        controls[1].config(state="normal" if state["manifest"] else "disabled")
        if error: msg.config(text="Não foi possível concluir: "+error)
        elif kind=="check":
            state["manifest"]=result
            controls[1].config(state="normal" if result else "disabled")
            msg.config(text=("Versão "+result["version"]+" disponível. Selecione Atualizar.") if result else "Você está atualizado.")
        else:
            restart(); return
        win.after(100,poll)
    def close():
        if not state["busy"]: win.destroy()
    def confirm_rollback():
        from tkinter import messagebox
        if messagebox.askyesno("Nexus TV","Restaurar a versão anterior?",parent=win): start(updater.rollback,"rollback")
    for name,action in [("Buscar atualização",lambda:start(updater.check,"check")),("Atualizar agora",lambda:start(lambda:updater.install(state["manifest"]),"install")),("Restaurar versão anterior",confirm_rollback),("Voltar",close)]:
        b=tk.Button(win,text=name,command=action,font=("Sans",16),width=30,pady=8)
        b.pack(pady=6); controls.append(b)
        b.bind("<Return>",lambda e,b=b:b.invoke())
        b.bind("<KP_Enter>",lambda e,b=b:b.invoke())
    controls[1].config(state="disabled")
    def step(delta):
        eligible=[b for b in controls if str(b["state"])!="disabled"]
        if eligible:
            cur=win.focus_get()
            eligible[(eligible.index(cur)+delta)%len(eligible) if cur in eligible else 0].focus_set()
        return "break"
    win.bind("<Up>",lambda e:step(-1))
    win.bind("<Down>",lambda e:step(1))
    win.bind("<Escape>",lambda e:close())
    win.protocol("WM_DELETE_WINDOW",close)
    controls[0].focus_set()
    win.after(100,poll)

def launch(i):
    global selected,child,loading,status,busy
    if child or busy: return
    selected=i
    url=APPS[i][3]
    if url=="power":
        if messagebox.askyesno("Nexus TV","Desligar a televisão?",parent=root):
            subprocess.Popen(["systemctl","poweroff"])
        return
    if url=="updates":
        layout(); update_screen(); return
    if url=="settings":
        layout(); settings(); return
    browser=shutil.which("firefox-esr") or shutil.which("firefox")
    if not browser:
        status="Firefox não encontrado."; schedule_draw(); return
    # Keep the fullscreen launcher mapped behind the browser at all times.
    loading=True; busy=True; status="Carregando…"; layout()
    def start():
        global child,busy,loading,status
        try:
            child=subprocess.Popen([browser,"--no-remote","--kiosk",url])
            root.after(250,check)
        except OSError as exc:
            busy=False; loading=False; status=str(exc); layout()
    root.after(75,start)
    def loading_step(n=0):
        if not loading: return
        canvas.itemconfigure("loading_hint",text="Aguarde alguns instantes"+("."*(n%4)))
        root.after(350,lambda:loading_step(n+1))
    loading_step()
def check():
    global child,loading,busy,status
    if child is None: return
    if child.poll() is None:
        if loading and not root.focus_displayof():
            loading=False; status="Aplicativo aberto"; schedule_draw()
        root.after(250 if loading else 750,check)
    else:
        code=child.returncode
        child=None; loading=False; busy=False
        status="Escolha um aplicativo para começar." if code==0 else "Não foi possível abrir. Feche outras janelas do Firefox e tente novamente."
        root.lift(); root.focus_force(); layout()
def focus_pulse():
    # brief, event-driven focus highlight; no idle animation loop
    if child or busy: return
    canvas.configure(bg=BG)
    schedule_draw()
canvas.bind("<Configure>",schedule_draw)
canvas.bind("<Motion>",hover)
for key,dx,dy in [("Left",-1,0),("Right",1,0),("Up",0,-1),("Down",0,1)]:
    root.bind("<"+key+">",lambda e,dx=dx,dy=dy:move(dx,dy))
root.bind("<Return>",lambda e:launch(selected))
root.bind("<KP_Enter>",lambda e:launch(selected))
root.bind("<FocusIn>",lambda e:focus_pulse())
root.after(30,layout)
tick()
root.mainloop()
