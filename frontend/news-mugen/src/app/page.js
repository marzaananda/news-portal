import Link from "next/link";

// simulasi data (nanti bisa dari API / JSON)
const allArticles = Array.from({ length: 50 }, (_, i) => ({
  id: i + 1,
  title: `Artikel ${i + 1}`,
  slug: `artikel-${i + 1}`,
}));

const ITEMS_PER_PAGE = 5;

export default function ArticlePage({ searchParams }) {
  const page = parseInt(searchParams.page) || 1;

  const start = (page - 1) * ITEMS_PER_PAGE;
  const end = start + ITEMS_PER_PAGE;

  const currentArticles = allArticles.slice(start, end);

  const totalPages = Math.ceil(allArticles.length / ITEMS_PER_PAGE);

  return (
    <div style={{ padding: "20px" }}>
      <h1>Daftar Artikel</h1>

      {/* LIST ARTIKEL */}
      {currentArticles.map((article) => (
        <div key={article.id} style={{ marginBottom: "10px" }}>
          <Link href={`/public/article/${article.slug}`}>
            {article.title}
          </Link>
        </div>
      ))}

      {/* PAGINATION */}
      <div style={{ marginTop: "20px" }}>
        {Array.from({ length: totalPages }, (_, i) => (
          <Link
            key={i}
            href={`/public/article?page=${i + 1}`}
            style={{
              marginRight: "10px",
              fontWeight: page === i + 1 ? "bold" : "normal",
            }}
          >
            {i + 1}
          </Link>
        ))}
      </div>
    </div>
  );
}