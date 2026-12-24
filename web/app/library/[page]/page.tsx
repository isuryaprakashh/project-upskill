import { LibraryView } from '@/components/LibraryView';

export default async function LibrarySubPage({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  return <LibraryView page={page} />;
}
