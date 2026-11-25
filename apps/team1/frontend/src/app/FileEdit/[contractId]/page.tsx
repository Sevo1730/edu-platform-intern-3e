import { redirect } from 'next/navigation';

interface Props {
  params: Promise<{ contractId: string }>;
}

export default async function Page({ params }: Props) {
  const { contractId } = await params;

  redirect(`/FileEdit?contractId=${encodeURIComponent(contractId)}`);
}
