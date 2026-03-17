import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ email: '', username: '', display_name: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await register(form);
      nav('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка регистрации');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#1a1d21]">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 bg-accent rounded-2xl flex items-center justify-center mb-4">
            <MessageSquare size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Создать аккаунт</h1>
          <p className="text-gray-400 text-sm mt-1">Это займёт меньше минуты</p>
        </div>

        <form onSubmit={submit} className="bg-main rounded-xl p-8 shadow-xl space-y-4">
          {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-3 py-2 rounded">{error}</div>}

          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5">Email</label>
            <input className="input-dark" type="email" placeholder="you@example.com"
              value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5">Имя пользователя</label>
            <input className="input-dark" placeholder="username" value={form.username}
              onChange={e => setForm(p => ({ ...p, username: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g,'') }))} required />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5">Отображаемое имя</label>
            <input className="input-dark" placeholder="Иван Иванов"
              value={form.display_name} onChange={e => setForm(p => ({ ...p, display_name: e.target.value }))} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5">Пароль</label>
            <input className="input-dark" type="password" placeholder="Минимум 6 символов"
              value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required minLength={6} />
          </div>

          <button type="submit" disabled={loading} className="btn-accent w-full mt-2">
            {loading ? 'Создаём...' : 'Зарегистрироваться'}
          </button>

          <p className="text-center text-sm text-gray-500 pt-2">
            Уже есть аккаунт?{' '}
            <Link to="/login" className="text-accent hover:underline">Войти</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
