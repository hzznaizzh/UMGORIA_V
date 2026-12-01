const raw=sessionStorage.getItem('umgoria_last_result');
const d=raw?JSON.parse(raw):null;
const labels=[['sumber_daya','Sumber daya'],['kepemimpinan','Kepemimpinan'],['lingkungan_kerja','Lingkungan kerja'],['nilai_organisasi','Nilai organisasi'],['stabilitas','Stabilitas'],['kinerja','Kinerja']];
const statusText={SANGAT_SEHAT:'Sangat sehat',SEHAT:'Sehat',CUKUP_SEHAT:'Cukup sehat',KURANG_SEHAT:'Kurang sehat'};
if(d){
 const score=Number(d.total_skor); const pct=Math.round(score/30*100);
 document.getElementById('totalScore').textContent=score;document.getElementById('category').textContent=statusText[d.status]||d.status;
 document.getElementById('categoryDescription').textContent=score>=25?'Kondisi organisasi berada pada kategori sangat sehat.':score>=19?'Kondisi organisasi sehat, tetap pertahankan dan tingkatkan faktor yang belum optimal.':score>=13?'Beberapa faktor perlu mendapat perhatian dan rencana perbaikan.':'Perlu perhatian dan pendampingan lebih lanjut untuk faktor organisasi.';
 document.getElementById('scorePercent').textContent=pct+'%';document.getElementById('resultId').textContent=d.id_umkm||'—';
 document.getElementById('resultFactors').innerHTML=labels.map(([k,n])=>{const v=Number((d.factors||{})[k]??0);return `<div class="factor-line"><div><span>${n}</span><b>${v.toFixed(1)}</b></div><div class="factor-track"><i style="width:${v*20}%"></i></div></div>`}).join('');
 const min=Math.min(...labels.map(([k])=>Number((d.factors||{})[k]??0)));
 const weak=labels.filter(([k])=>Number((d.factors||{})[k]??0)===min).map(([,n])=>n);
 document.getElementById('recommendTitle').textContent='Prioritas evaluasi: '+weak.join(', ');
 document.getElementById('recommendText').textContent=`Faktor dengan skor terendah adalah ${weak.join(', ')} (${min}/5). Tinjau kembali kondisi faktor tersebut dan susun langkah perbaikan yang realistis bersama tim usaha.`;
}else{
 document.getElementById('categoryDescription').textContent='Belum ada hasil baru pada sesi ini. Mulai asesmen untuk melihat hasil.';
 document.getElementById('resultFactors').innerHTML='<p class="empty-state">Tidak ada data asesmen untuk ditampilkan.</p>';
}
