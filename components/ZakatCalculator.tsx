"use client";
import {useState} from 'react';
import Link from 'next/link';
import {estimateZakat,type ZakatType} from '@/lib/zakat-estimate';
const rupiah=(value:number)=>`Rp ${value.toLocaleString('id-ID')}`;
export default function ZakatCalculator(){
 const [type,setType]=useState<ZakatType>('penghasilan');
 const [value,setValue]=useState('');
 const [nisab,setNisab]=useState('');
 const [price,setPrice]=useState('');
 const [haul,setHaul]=useState(false);
 const result=value.trim()===''?null:estimateZakat(type,Number(value),Number(nisab),Number(price),haul);
 return <section className="space-y-4">
   <div className="grid grid-cols-3 gap-1" role="group" aria-label="Jenis zakat">
     {([['penghasilan','Penghasilan'],['maal','Maal'],['emas','Emas']] as const).map(([id,label])=><button key={id} type="button" aria-pressed={type===id} onClick={()=>{setType(id);setValue('');}} className={`py-3 text-xs font-semibold border ${type===id?'bg-sky-700 text-white':'bg-white text-slate-700'}`}>{label}</button>)}
   </div>
   <label className="block text-sm font-medium">{type==='penghasilan'?'Total penghasilan bulanan (Rp)':type==='maal'?'Harta bersih yang memenuhi ketentuan (Rp)':'Berat emas simpanan (gram)'}<input aria-label="Nilai harta atau penghasilan" value={value} onChange={e=>setValue(e.target.value)} type="number" min="0" step={type==='emas'?'any':'1'} className="border p-3 w-full mt-1"/></label>
   {type==='penghasilan'?<label className="block text-sm font-medium">Nisab bulanan resmi sesuai periode (Rp)<input aria-label="Nisab bulanan" value={nisab} onChange={e=>setNisab(e.target.value)} type="number" min="1" step="1" className="border p-3 w-full mt-1"/></label>:<>
     <label className="block text-sm font-medium">Harga emas per gram pada tanggal perhitungan (Rp)<input aria-label="Harga emas per gram" value={price} onChange={e=>setPrice(e.target.value)} type="number" min="1" step="1" className="border p-3 w-full mt-1"/></label>
     <p className="text-xs text-slate-600">Nisab setara 85 gram emas. {Number(price)>0&&`Dengan harga di atas: ${rupiah(85*Number(price))}.`}</p>
     <label className="flex gap-2 items-start text-sm"><input type="checkbox" checked={haul} onChange={e=>setHaul(e.target.checked)}/> Saya telah memeriksa bahwa harta memenuhi haul dan syarat zakat.</label>
   </>}
   <div className="bg-slate-50 border p-4 text-center space-y-1" aria-live="polite">
     <p className="text-sm font-semibold">Perkiraan zakat (2,5%)</p>
     <p className="text-2xl font-bold text-sky-800">{result===null?'Lengkapi data':rupiah(result)}</p>
     <p className="text-xs text-slate-600">{result===0?'Nilai yang dimasukkan belum mencapai nisab.':'Hasil bukan penetapan kewajiban atau bukti pembayaran.'}</p>
   </div>
   <p className="text-xs text-slate-600">Rujukan: <a className="underline" href="https://www.baznas.go.id/zakatpenghasilan" target="_blank" rel="noreferrer">BAZNAS – Zakat Penghasilan</a> dan <a className="underline" href="https://www.baznas.go.id/zakatemas" target="_blank" rel="noreferrer">Zakat Emas</a>. Jangan memakai nisab tahun sebelumnya tanpa memeriksa periode yang berlaku.</p>
   <Link href="/program?cat=zakat" className="block text-center bg-sky-700 text-white p-3 font-semibold">Lihat program zakat</Link>
 </section>
}
