import { logoutAction } from './actions';
import { NavLink } from '@/components/NavLink';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <nav className="nav">
        <span className="brand">DailyFlow</span>
        <NavLink href="/quotes">Frases</NavLink>
        <NavLink href="/categories">Categorias</NavLink>
        <NavLink href="/authors">Autores</NavLink>
        <form action={logoutAction}>
          <button className="btn secondary" type="submit">
            Sair
          </button>
        </form>
      </nav>
      <main className="container">{children}</main>
    </>
  );
}
