import { loginAction } from './actions';

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const message =
    error === 'invalid'
      ? 'Password incorreta.'
      : error === 'config'
        ? 'ADMIN_PASSWORD não está definida no servidor.'
        : null;

  return (
    <div className="container" style={{ maxWidth: 400, paddingTop: 80 }}>
      <div className="card">
        <h1>DailyFlow — Admin</h1>
        <form action={loginAction}>
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoFocus required />
          {message ? <p className="error">{message}</p> : null}
          <button className="btn" type="submit" style={{ marginTop: 16, width: '100%' }}>
            Entrar
          </button>
        </form>
      </div>
      <p className="muted">
        Gate simples por password. Antes de expor publicamente, colocar atrás de autenticação
        forte e de rede privada.
      </p>
    </div>
  );
}
