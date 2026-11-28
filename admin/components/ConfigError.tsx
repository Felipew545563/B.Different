export function ConfigError({ message }: { message: string }) {
  return (
    <div className="card">
      <h2>Configuração em falta</h2>
      <p className="muted">
        Não foi possível ligar ao Supabase. Confirma <code>SUPABASE_URL</code> e{' '}
        <code>SUPABASE_SERVICE_ROLE_KEY</code> em <code>admin/.env</code> e que as tabelas
        foram criadas (<code>supabase/migrations/0001_init.sql</code>).
      </p>
      <p className="error">{message}</p>
    </div>
  );
}
