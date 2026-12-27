import Form from '../components/ui/Form';
import Modal from '../components/ui/Modal';
import { useState } from 'react';
import { run, useData } from '../hooks/useData';
import { api } from '../services/api';
export default function RecurringPage() {
  const [data, reload] = useData('/recurring');
  const [users] = useData('/users');
  const [editing, setEditing] = useState(null);
  if (!data) return <p>Loading...</p>;
  const { templates } = data;
  const editTemplate = t => setEditing(t);
  const saveEdit = v => run(async () => {
    await api(`/recurring/${editing._id}`, 'PUT', v); setEditing(null); await reload();
  });
  return <><h1 className="text-2xl font-semibold">Recurring tasks</h1>
    <div className="card overflow-x-auto"><table className="w-full min-w-[600px] text-left">
      <thead><tr>{['Task', 'Frequency', 'Employees', 'Start', 'State', 'Action'].map(h => <th key={h} className="p-2">{h}</th>)}</tr></thead>
      <tbody>{templates.map(t => <tr key={t._id} className="border-t border-line">
        <td className="p-2">{t.title}</td><td className="p-2">{t.frequency}</td><td className="p-2">{t.assignees.map(a => a.name).join(', ')}</td>
        <td className="p-2">{t.startDate}</td><td className="p-2">{t.isActive ? 'Active' : 'Paused'}</td>
        <td className="p-2"><div className="flex gap-2"><button className="btn-outline" onClick={() => editTemplate(t)}>Edit</button>
          <button className="btn-outline" onClick={() => run(async () => { await api(`/recurring/${t._id}`, 'PATCH', { isActive: !t.isActive }); await reload(); })}>{t.isActive ? 'Pause' : 'Resume'}</button></div></td></tr>)}</tbody></table></div>
    <Modal open={Boolean(editing)} onClose={()=>setEditing(null)} title="Edit recurring task">
      {editing && users && <Form label="Save future changes" fields={[
        {name:'title',text:'Title',required:true,defaultValue:editing.title},
        {name:'description',text:'Description',defaultValue:editing.description},
        {name:'assignees',text:'Employees',checkboxDropdown:true,multiple:true,required:true,defaultValue:editing.assignees.map(a=>a._id),options:users.filter(u=>u.role==='Employee'&&u.active).map(u=>[u._id,u.name])},
        {name:'startDate',text:'New start date',type:'date',required:true,defaultValue:editing.startDate},
        {name:'dueTime',text:'End time',type:'time',required:true,defaultValue:editing.dueTime||'17:00'},
        {name:'interval',text:'Repeat every',type:'number',min:1,required:true,defaultValue:editing.interval||1},
        ...(editing.frequency==='weekly'?[{name:'weekdays',text:'Weekdays',checkboxDropdown:true,multiple:true,required:true,defaultValue:editing.weekdays,options:['Saturday','Sunday','Monday','Tuesday','Wednesday','Thursday','Friday'].map((d,i)=>[(i+6)%7,d])}]:[]),
        ...(editing.frequency==='monthly'?[{name:'monthDay',text:'Day of month',required:true,defaultValue:editing.monthDay,options:[...Array.from({length:31},(_,i)=>[i+1,String(i+1)]),['last','Last day'],['firstWorking','First working day'],['lastWorking','Last working day']]}]:[]),
        {name:'skipWeekly',text:'Apply holiday rule on weekly holidays',required:true,options:[['yes','Yes'],['no','No']],defaultValue:editing.skipWeekly?'yes':'no'},
        {name:'skipPublic',text:'Apply holiday rule on public holidays',required:true,options:[['yes','Yes'],['no','No']],defaultValue:editing.skipPublic?'yes':'no'},
        {name:'holidayAction',text:'When on a holiday',required:true,options:[['skip','Skip'],['next','Next working day'],['previous','Previous working day'],['keep','Keep scheduled date']],defaultValue:editing.holidayAction||'skip'},
        {name:'endDate',text:'Repeat until',type:'date',required:false,defaultValue:editing.endDate||''}
      ]} submit={saveEdit}/>}
    </Modal>
  </>;
}
