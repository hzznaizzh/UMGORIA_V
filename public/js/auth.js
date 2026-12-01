async function sendForm(form, endpoint) {
  const msg=document.getElementById('message'); const btn=form.querySelector('button[type=submit]');
  msg.textContent='Memproses…'; btn.disabled=true;
  try {
    const payload=Object.fromEntries(new FormData(form).entries());
    const res=await fetch(`api/${endpoint}.php`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
    const data=await res.json();
    if(!res.ok || !data.success) throw new Error(data.message||'Permintaan gagal.');
    location.href=data.redirect||'dashboard.html';
  } catch(e){msg.textContent=e.message||'Tidak dapat terhubung ke server.';btn.disabled=false;}
}
document.getElementById('loginForm')?.addEventListener('submit',e=>{e.preventDefault();sendForm(e.currentTarget,'login')});
document.getElementById('registerForm')?.addEventListener('submit',e=>{e.preventDefault();sendForm(e.currentTarget,'register')});
