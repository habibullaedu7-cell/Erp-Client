import { useState } from 'react';
import Form from '../components/ui/Form';
import Modal from '../components/ui/Modal';
import { useData, run } from '../hooks/useData';
import { api } from '../services/api';

export default function HolidaysPage() {
  const [data, reload] = useData('/recurring/holidays');
  const [editing, setEditing] = useState(null);
  if (!data) return <p>Loading...</p>;
  const save = async (body) => run(async () => {
    if (editing) await api(`/recurring/holidays/${editing.index}`, 'PUT', body);
    else await api('/recurring/holidays','POST',body);
    setEditing(null); await reload();
  });
  const remove = index => run(async () => {
    await api(`/recurring/holidays/${index}`,'DELETE'); await reload();
  });
  return <>
    <h1 className="text-2xl font-semibold">Public holidays</h1>
    <Form label="Add holiday" fields={[{name:'date',text:'Date',type:'date',required:true},{name:'name',text:'Name',required:true}]} submit={save}/>
    <div className="card">
      <table className="w-full text-left"><thead><tr><th className="p-2">Date</th><th className="p-2">Name</th><th className="p-2 text-right">Actions</th></tr></thead>
      <tbody>{data.holidays.map((h,i)=><tr key={`${h.date}-${i}`} className="border-t border-line"><td className="p-2">{h.date}</td><td className="p-2">{h.name}</td>
        <td className="p-2"><div className="flex justify-end gap-2"><button className="btn-outline" onClick={()=>setEditing({...h,index:i})}>Edit</button>
          <button className="text-red-600" onClick={()=>remove(i)}>Delete</button></div></td></tr>)}</tbody></table>
    </div>
    <Modal open={Boolean(editing)} onClose={()=>setEditing(null)} title="Edit holiday">
      {editing && <Form label="Save holiday" fields={[{name:'date',text:'Date',type:'date',required:true,defaultValue:editing.date},{name:'name',text:'Name',required:true,defaultValue:editing.name}]} submit={save}/>}
    </Modal>
  </>;
}
