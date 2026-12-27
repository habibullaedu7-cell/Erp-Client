import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Form from '../components/ui/Form';
import { useData } from '../hooks/useData';
import { api } from '../services/api';

const types = [
  ['once', 'One-time'], ['daily', 'Daily'], ['weekly', 'Weekly'], ['monthly', 'Monthly'], ['custom', 'Custom']
];
const weekdays = ['Saturday','Sunday','Monday','Tuesday','Wednesday','Thursday','Friday'];
const localDate = d => d ? new Date(d).toISOString().slice(0,10) : '';

function CustomCalendar({ selected, setSelected }) {
  const [month, setMonth] = useState(() => new Date());
  const year = month.getFullYear(), monthIndex = month.getMonth();
  const first = new Date(year, monthIndex, 1), start = first.getDay();
  const days = new Date(year, monthIndex + 1, 0).getDate();
  const toggle = day => {
    const date = `${year}-${String(monthIndex + 1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
    setSelected(v => v.includes(date) ? v.filter(x => x !== date) : [...v, date].sort());
  };
  return <div className="card sm:col-span-2">
    <div className="mb-3 flex items-center justify-between">
      <button type="button" className="btn-outline" onClick={() => setMonth(new Date(year, monthIndex - 1, 1))}>Previous</button>
      <strong>{month.toLocaleDateString('en-GB', { month:'long', year:'numeric' })}</strong>
      <button type="button" className="btn-outline" onClick={() => setMonth(new Date(year, monthIndex + 1, 1))}>Next</button>
    </div>
    <div className="grid grid-cols-7 gap-1 text-center text-xs">
      {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => <b key={d} className="p-2">{d}</b>)}
      {Array.from({length:start}, (_,i) => <span key={`e${i}`} />)}
      {Array.from({length:days}, (_,i) => {
        const day=i+1, date=`${year}-${String(monthIndex+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`, on=selected.includes(date);
        return <button type="button" key={date} onClick={() => toggle(day)} className={`h-10 rounded-lg border ${on ? 'border-primary bg-primary text-white' : 'border-line bg-white'}`}>{day}</button>;
      })}
    </div>
  </div>;
}

export default function TaskFormPage() {
  const { id } = useParams(), go = useNavigate();
  const [users] = useData('/users'), [tasks] = useData('/tasks');
  const [freq, setFreq] = useState('once'), [selectedDates, setSelectedDates] = useState([]);
  if (!users || (id && !tasks)) return <p>Loading...</p>;
  const employees = users.filter(u => u.role === 'Employee' && u.active).map(u => [u._id,u.name]);
  const edit = id ? tasks.find(t => t._id === id) : null;
  if (id && !edit) return <p>Task not found.</p>;

  const submit = async v => {
    if (id) await api(`/tasks/${id}`, 'PUT', v);
    else if (freq === 'once') await api('/tasks','POST',v);
    else await api('/recurring','POST',{...v, frequency:freq, selectedDates});
    go(id ? '/tasks' : freq === 'once' ? '/tasks' : '/admin/recurring');
  };
  const assignees = { name:'assignees', text:'Employees', checkboxDropdown:true, multiple:true, required:true, defaultValue:edit?.assignees?.map(a=>a.user._id)||[], options:employees };
  const common = [
    { name:'title', text:'Title', required:true, defaultValue:edit?.title },
    { name:'description', text:'Description', defaultValue:edit?.description },
    assignees
  ];
  let fields = [];
  if (id) fields = [...common, { name:'dueDate', text:'Due date', type:'date', required:true, defaultValue:localDate(edit.dueDate) }];
  else if (freq === 'once') fields = [...common, { name:'dueDate', text:'Due date', type:'date', required:true }];
  else {
    if (freq === 'custom') fields = [...common, { name:'dueTime', text:'End time', type:'time', required:true, defaultValue:'17:00' }];
    else fields = [...common, { name:'startDate', text:'Start date', type:'date', required:true }, { name:'dueTime', text:'End time', type:'time', required:true, defaultValue:'17:00' }];
    if (freq !== 'custom') fields.push({ name:'interval', text:'Repeat every', type:'number', min:1, required:true, defaultValue:1 });
    if (freq === 'weekly') fields.push({ name:'weekdays', text:'Weekdays', checkboxDropdown:true, multiple:true, required:true, defaultValue:[], options:weekdays.map((d,i)=>[(i+6)%7,d]) });
    if (freq === 'monthly') fields.push({ name:'monthDay', text:'Day of month', required:true, options:[...Array.from({length:31},(_,i)=>[i+1,String(i+1)]),['last','Last day'],['firstWorking','First working day'],['lastWorking','Last working day']] });
    if (freq !== 'custom') {
      fields.push(
        { name:'skipWeekly', text:'Apply holiday rule on weekly holidays', required:true, options:[['yes','Yes'],['no','No']], defaultValue:'no' },
        { name:'skipPublic', text:'Apply holiday rule on public holidays', required:true, options:[['yes','Yes'],['no','No']], defaultValue:'no' },
        { name:'holidayAction', text:'When on a holiday', required:true, options:[['skip','Skip'],['next','Next working day'],['previous','Previous working day'],['keep','Keep scheduled date']], defaultValue:'skip' },
        { name:'endDate', text:'Repeat until', type:'date', required:false }
      );
    }
  }

  return <>
    <h1 className="text-2xl font-semibold">{id ? 'Edit task' : 'Assign task'}</h1>
    {!id && <section className="card">
      <p className="mb-3 font-medium">Select task type</p>
      <div className="grid gap-2 sm:grid-cols-5">{types.map(([value,label]) =>
        <button key={value} type="button" onClick={()=>setFreq(value)} className={`rounded-xl border px-3 py-4 font-medium ${freq===value?'border-primary bg-soft text-primary':'border-line bg-white'}`}>{label}</button>
      )}</div>
    </section>}
    {!id && freq === 'custom' && <CustomCalendar selected={selectedDates} setSelected={setSelectedDates} />}
    <Form label="Save task" fields={fields} submit={submit} />
  </>;
}
