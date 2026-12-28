import Form from '../components/ui/Form';
import { api } from '../services/api';
export default function ProfilePage({ user, logout }) {
  return <><h1 className="text-2xl font-semibold">{user.name}</h1>
    <Form label="Change password" submit={async v => { await api('/password', 'PATCH', v); logout(); }}
      fields={[{ name: 'current', text: 'Current password', type: 'password', required: true }, { name: 'next', text: 'New password', type: 'password', minLength: 8, required: true }]} /></>;
}
