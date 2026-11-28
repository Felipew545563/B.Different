import { getAdminClient } from '@/lib/supabaseAdmin';
import { ConfigError } from '@/components/ConfigError';
import { createAuthor, deleteAuthor } from './actions';

export const dynamic = 'force-dynamic';

interface AuthorRow {
  id: string;
  name: string;
  bio: string | null;
}

export default async function AuthorsPage() {
  let authors: AuthorRow[] = [];
  try {
    const supabase = getAdminClient();
    const { data, error } = await supabase
      .from('authors')
      .select('id,name,bio')
      .order('name', { ascending: true });
    if (error) throw new Error(error.message);
    authors = (data as AuthorRow[]) ?? [];
  } catch (err) {
    return <ConfigError message={(err as Error).message} />;
  }

  return (
    <>
      <h1>Autores</h1>

      <div className="card">
        <h2>Novo autor</h2>
        <form action={createAuthor}>
          <label htmlFor="name">Nome</label>
          <input id="name" name="name" required />
          <label htmlFor="bio">Bio (opcional)</label>
          <textarea id="bio" name="bio" />
          <button className="btn" type="submit" style={{ marginTop: 12 }}>
            Adicionar
          </button>
        </form>
      </div>

      <div className="card">
        <h2>Autores ({authors.length})</h2>
        <table>
          <thead>
            <tr>
              <th>Nome</th>
              <th>Bio</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {authors.map((a) => (
              <tr key={a.id}>
                <td>{a.name}</td>
                <td className="muted">{a.bio ?? '—'}</td>
                <td>
                  <form action={deleteAuthor}>
                    <input type="hidden" name="id" value={a.id} />
                    <button className="btn danger" type="submit">
                      Eliminar
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
