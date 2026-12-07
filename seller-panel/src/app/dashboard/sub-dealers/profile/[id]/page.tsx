import { SubDealerModule } from '@/components/sub-dealers/SubDealerModule';
export default async function SubDealerProfilePage({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; return <SubDealerModule view="profile" id={id} />; }
