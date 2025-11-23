'use client';

interface ReaderSectionProps {
  title: string | null;
  content: string;
}

export default function ReaderSection({ title, content }: ReaderSectionProps) {
  return (
    <article className="px-4 py-8 md:px-6">
      <div className="prose prose-lg lg:prose-xl dark:prose-invert max-w-3xl mx-auto">
        {title && <h2 className="text-3xl font-extrabold tracking-tight leading-tight mb-6">{title}</h2>}
        <div dangerouslySetInnerHTML={{ __html: content }} />
      </div>
    </article>
  );
}
