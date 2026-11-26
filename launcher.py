#!/usr/bin/env python3
import tkinter as tk
import subprocess, time, shutil, sys, os, threading, queue
import updater
VERSION = "0.2.0"
root=tk.Tk()
root.title("NEXUS TV "+VERSION)
root.attributes("-fullscreen",True)
root.configure(bg="#101522")
root.config(cursor="none")
apps=[("NETFLIX","#d71920","https://www.netflix.com/browse"),("YouTube","#c62828","https://www.youtube.com/tv"),("Prime Video","#007aab","https://www.primevideo.com/"),("Globoplay","#b64271","https://globoplay.globo.com/"),("Atualizações","#36435a","settings"),("Desligar","#36435a","power")]
selected=0
buttons=[]
child=None
confirm=False
header=tk.Frame(root,bg="#101522")
header.pack(fill="x",padx=55,pady=(35,12))
tk.Label(header,text="NEXUS TV",font=("Sans",30,"bold"),fg="white",bg="#101522").pack(side="left")
clock=tk.Label(header,font=("Sans",20),fg="#aab9cf",bg="#101522")
clock.pack(side="right")
tk.Label(root,text="Escolha o que assistir",font=("Sans",20),fg="#aab9cf",bg="#101522").pack(anchor="w",padx=55,pady=(8,22))
grid=tk.Frame(root,bg="#101522")
grid.pack(fill="both",expand=True,padx=45,pady=(0,15))
for i,(name,color,url) in enumerate(apps):
    frame=tk.Frame(grid,bg=color,highlightthickness=4,highlightbackground="#101522")
    frame.grid(row=i//3,column=i%3,padx=10,pady=10,sticky="nsew")
    label=tk.Label(frame,text=name,bg=color,fg="white",font=("Sans",22,"bold"),wraplength=240)
    label.pack(expand=True,fill="both")
    label.bind("<Button-1>",lambda e,i=i: launch(i))
    buttons.append(frame)
for i in range(3): grid.columnconfigure(i,weight=1,uniform="cols")
for i in range(2): grid.rowconfigure(i,weight=1,uniform="rows")
status=tk.Label(root,text="Setas: navegar   •   OK: abrir   •   Alt+F4: voltar do aplicativo",font=("Sans",13),fg="#aab9cf",bg="#101522")
status.pack(pady=(0,22))
def paint():
    for i,b in enumerate(buttons): b.configure(highlightbackground="white" if i==selected else "#101522")
def move(dx,dy):
    global selected,confirm
    confirm=False
    selected=((selected//3+dy)%2)*3+(selected%3+dx)%3
    status.config(text="Setas: navegar   •   OK: abrir   •   Alt+F4: voltar do aplicativo")
    paint()
def update_screen():
    win=tk.Toplevel(root)
    win.title("Atualizações")
    win.configure(bg="#101522")
    win.attributes("-fullscreen",True)
    win.transient(root)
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
    global selected,child,confirm
    selected=i; paint()
    url=apps[i][2]
    if url=="power":
        if not confirm:
            confirm=True; status.config(text="Pressione OK novamente para desligar, ou uma seta para cancelar."); return
        subprocess.Popen(["systemctl","poweroff"]); return
    confirm=False
    if url=="settings":
        update_screen()
        return
    browser=shutil.which("firefox-esr") or shutil.which("firefox")
    if not browser: status.config(text="Firefox não encontrado."); return
    root.config(cursor="")
    child=subprocess.Popen([browser,"--kiosk",url])
    root.iconify()
    root.after(500,check)
def check():
    global child
    if child and child.poll() is None: root.after(500,check)
    else:
        child=None
        root.deiconify(); root.attributes("-fullscreen",True); root.config(cursor="none"); root.focus_force()
def tick():
    clock.config(text=time.strftime("%H:%M"))
    root.after(1000,tick)
for key,dx,dy in [("Left",-1,0),("Right",1,0),("Up",0,-1),("Down",0,1)]:
    root.bind("<"+key+">",lambda e,dx=dx,dy=dy:move(dx,dy))
root.bind("<Return>",lambda e:launch(selected))
root.bind("<KP_Enter>",lambda e:launch(selected))
root.bind("<Escape>",lambda e:move(0,0))
paint(); tick(); root.mainloop()
