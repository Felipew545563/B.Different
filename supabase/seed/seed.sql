-- Seed inicial (conteúdo ORIGINAL — ESPECIFICACAO §0.4).
-- Correr depois de 0001_init.sql.

insert into categories (slug, name, sort_order, is_premium) values
  ('disciplina', 'Disciplina', 1, false),
  ('sucesso', 'Sucesso', 2, false),
  ('autoconfianca', 'Autoconfiança', 3, false),
  ('treino', 'Treino', 4, false),
  ('felicidade', 'Felicidade', 5, false),
  ('desenvolvimento', 'Desenvolvimento', 6, false),
  ('filosofia', 'Filosofia', 7, true)
on conflict (slug) do nothing;

insert into quotes (text, category_id, language, is_premium, is_featured, is_published)
select v.text, c.id, 'pt', false, v.featured, true
from (values
  ('Começa pequeno, mas começa hoje.', 'disciplina', true),
  ('A constância vence o talento quando o talento descansa.', 'disciplina', false),
  ('O sucesso é a soma de pequenos esforços repetidos todos os dias.', 'sucesso', true),
  ('Não esperes pela motivação. Cria o hábito e ela aparece.', 'disciplina', false),
  ('Acredita primeiro tu; o resto do mundo segue depois.', 'autoconfianca', false),
  ('Cada repetição aproxima-te de quem queres ser.', 'treino', false),
  ('A felicidade mora nas coisas simples que fazemos com atenção.', 'felicidade', false),
  ('Hoje é um bom dia para dar o próximo passo.', 'desenvolvimento', false)
) as v(text, slug, featured)
join categories c on c.slug = v.slug;
