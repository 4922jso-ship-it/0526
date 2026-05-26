import Link from 'next/link';

type Assignment = {
  id: string;
  title: string;
  description: string;
  link: string;
  author_email?: string;
};

export default function AssignmentCard({ item, isOwner, onDelete }: { item: Assignment; isOwner?: boolean; onDelete?: (id: string) => void }) {
  return (
    <article className="card">
      <div>
        <h3 className="title">{item.title}</h3>
        <p className="meta">작성자: {item.author_email ?? '익명'}</p>
      </div>
      <p className="desc">{item.description}</p>
      <div className="actions">
        <a href={item.link} target="_blank" rel="noreferrer" className="link-btn">
          상세 보기
        </a>
        {isOwner ? (
          <>
            <Link href={`/edit/${item.id}`} className="btn">
              수정
            </Link>
            <button className="btn danger" onClick={() => onDelete && onDelete(item.id)}>
              삭제
            </button>
          </>
        ) : null}
      </div>
    </article>
  );
}
