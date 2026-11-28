import { getAdminClient } from '@/lib/supabaseAdmin';
import { ConfigError } from '@/components/ConfigError';
import { createCategory, deleteCategory, setCategoryPremium } from './actions';

export const dynamic = 'force-dynamic';

interface CategoryRow {
  id: string;
  slug: string;
  name: string;
  sort_order: number;
  is_premium: boolean;
}

export default async function CategoriesPage() {
  let categories: CategoryRow[] = [];
  try {
    const supabase = getAdminClient();
    const { data, error } = await supabase
      .from('categories')
      .select('id,slug,name,sort_order,is_premium')
      .order('sort_order', { ascending: true });
    if (error) throw new Error(error.message);
    categories = (data as CategoryRow[]) ?? [];
  } catch (err) {
    return <ConfigError message={(err as Error).message} />;
  }

  return (
    <>
      <h1>Categorias</h1>

      <div className="card">
        <h2>Nova categoria</h2>
        <form action={createCategory}>
          <div className="row">
            <div>
              <label htmlFor="name">Nome</label>
              <input id="name" name="name" required />
            </div>
            <div>
              <label htmlFor="slug">Slug</label>
              <input id="slug" name="slug" placeholder="disciplina" required />
            </div>
            <div>
              <label htmlFor="sort_order">Ordem</label>
              <input id="sort_order" name="sort_order" type="number" defaultValue={0} />
            </div>
          </div>
          <label style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 12 }}>
            <input type="checkbox" name="is_premium" style={{ width: 'auto' }} /> Só Premium
          </label>
          <button className="btn" type="submit" style={{ marginTop: 12 }}>
            Adicionar
          </button>
        </form>
      </div>

      <div className="card">
        <h2>Categorias ({categories.length})</h2>
        <table>
          <thead>
            <tr>
              <th>Nome</th>
              <th>Slug</th>
              <th>Ordem</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.id}>
                <td>
                  {c.name}
                  {c.is_premium ? <span className="badge"> Premium</span> : null}
                </td>
                <td>{c.slug}</td>
                <td>{c.sort_order}</td>
                <td>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <form action={setCategoryPremium}>
                      <input type="hidden" name="id" value={c.id} />
                      <input type="hidden" name="next" value={String(!c.is_premium)} />
                      <button className="btn secondary" type="submit">
                        {c.is_premium ? 'Tornar grátis' : 'Tornar Premium'}
                      </button>
                    </form>
                    <form action={deleteCategory}>
                      <input type="hidden" name="id" value={c.id} />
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
