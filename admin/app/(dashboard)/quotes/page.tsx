import { getAdminClient } from '@/lib/supabaseAdmin';
import { ConfigError } from '@/components/ConfigError';
import { createQuote, deleteQuote, setFeatured, setPublished } from './actions';

export const dynamic = 'force-dynamic';

interface QuoteRow {
  id: string;
  text: string;
  language: string;
  is_premium: boolean;
  is_featured: boolean;
  is_published: boolean;
  authors: { name: string } | { name: string }[] | null;
  categories: { name: string } | { name: string }[] | null;
}
interface Named {
  id: string;
  name: string;
}

function one<T>(rel: T | T[] | null): T | null {
  if (rel == null) return null;
  return Array.isArray(rel) ? (rel[0] ?? null) : rel;
}

export default async function QuotesPage() {
  let quotes: QuoteRow[] = [];
  let categories: Named[] = [];
  let authors: Named[] = [];
  try {
    const supabase = getAdminClient();
    const [q, c, a] = await Promise.all([
      supabase
        .from('quotes')
        .select(
          'id,text,language,is_premium,is_featured,is_published,authors(name),categories(name)',
        )
        .order('created_at', { ascending: false })
        .limit(200),
      supabase.from('categories').select('id,name').order('sort_order'),
      supabase.from('authors').select('id,name').order('name'),
    ]);
    if (q.error) throw new Error(q.error.message);
    quotes = (q.data as QuoteRow[]) ?? [];
    categories = (c.data as Named[]) ?? [];
    authors = (a.data as Named[]) ?? [];
  } catch (err) {
    return <ConfigError message={(err as Error).message} />;
  }

  return (
    <>
      <h1>Frases</h1>

      <div className="card">
        <h2>Nova frase</h2>
        <form action={createQuote}>
          <label htmlFor="text">Texto</label>
          <textarea id="text" name="text" required />
          <div className="row">
            <div>
              <label htmlFor="category_id">Categoria</label>
              <select id="category_id" name="category_id">
                <option value="">—</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="author_id">Autor</label>
              <select id="author_id" name="author_id">
                <option value="">—</option>
                {authors.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="language">Idioma</label>
              <select id="language" name="language" defaultValue="pt">
                <option value="pt">pt</option>
                <option value="en">en</option>
              </select>
            </div>
          </div>
          <label htmlFor="source_reference">Fonte (opcional)</label>
          <input id="source_reference" name="source_reference" />
          <div className="row" style={{ marginTop: 12 }}>
            <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input type="checkbox" name="is_premium" style={{ width: 'auto' }} /> Premium
            </label>
            <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input type="checkbox" name="is_published" defaultChecked style={{ width: 'auto' }} />{' '}
              Publicada
            </label>
          </div>
          <button className="btn" type="submit" style={{ marginTop: 12 }}>
            Adicionar
          </button>
        </form>
      </div>

      <div className="card">
        <h2>Frases ({quotes.length})</h2>
        <table>
          <thead>
            <tr>
              <th>Texto</th>
              <th>Categoria</th>
              <th>Estado</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {quotes.map((row) => (
              <tr key={row.id}>
                <td>
                  {row.text}
                  <div className="muted">
                    {one(row.authors)?.name ?? 'Autor desconhecido'} · {row.language}
                  </div>
                </td>
                <td>{one(row.categories)?.name ?? '—'}</td>
                <td>
                  <span className={`badge ${row.is_published ? 'on' : ''}`}>
                    {row.is_published ? 'Publicada' : 'Rascunho'}
                  </span>
                  {row.is_featured ? <span className="badge on">Destaque</span> : null}
                  {row.is_premium ? <span className="badge">Premium</span> : null}
                </td>
                <td>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <form action={setPublished}>
                      <input type="hidden" name="id" value={row.id} />
                      <input type="hidden" name="next" value={String(!row.is_published)} />
                      <button className="btn secondary" type="submit">
                        {row.is_published ? 'Despublicar' : 'Publicar'}
                      </button>
                    </form>
                    <form action={setFeatured}>
                      <input type="hidden" name="id" value={row.id} />
                      <input type="hidden" name="next" value={String(!row.is_featured)} />
                      <button className="btn secondary" type="submit">
                        {row.is_featured ? 'Remover destaque' : 'Destacar'}
                      </button>
                    </form>
                    <form action={deleteQuote}>
                      <input type="hidden" name="id" value={row.id} />
                      <button className="btn danger" type="submit">
                        Eliminar
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
