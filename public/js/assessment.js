const fields=['sumber_daya','kepemimpinan','lingkungan_kerja','nilai_organisasi','stabilitas','kinerja'];
const form=document.getElementById('assessmentForm'); const msg=document.getElementById('formMessage');
async function loadIdentity(){
 const r=await fetch('api/me.php'); if(!r.ok){location.href='login.html';return}
 const d=await r.json(); document.getElementById('businessIdentity').textContent=`${d.user.nama_umkm} · ${d.user.id_umkm}`;
}
document.querySelectorAll('.rating-control input').forEach(input=>input.addEventListener('input',()=>input.nextElementSibling.value=input.value));
loadIdentity();
form.addEventListener('submit',async e=>{
 e.preventDefault(); const btn=document.getElementById('submitAssessment'); btn.disabled=true; btn.textContent='Mengirim asesmen…'; msg.textContent='';
 try{
   const meResponse=await fetch('api/me.php');
   if(!meResponse.ok){location.href='login.html';return;}
   const me=await meResponse.json();
   const payload={id_umkm:me.user.id_umkm}; fields.forEach(k=>payload[k]=Number(form.elements[k].value));
   const response=await fetch('https://n8n-production-1b20ca9b.up.railway.app/webhook/predict',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
   const data=await response.json();
   const result=Array.isArray(data)?data[0]:data;
   if(!response.ok || result.success===false) throw new Error(result.message||'Workflow belum aktif atau terjadi kesalahan.');
   const item=result.data||result;
   sessionStorage.setItem('umgoria_last_result',JSON.stringify(item));
   location.href='result.html';
 }catch(err){
   msg.textContent='Tidak dapat mengirim ke Webhook n8n. Pastikan Docker berjalan, workflow “UMGORIA - Prediksi Kesehatan” sudah diimpor dan Active. Detail: '+err.message;
   btn.disabled=false;btn.textContent='Coba kirim kembali →';
 }
});
