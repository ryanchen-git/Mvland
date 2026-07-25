import { Sidebar } from '@/components/sidebar';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';

export default function DiscussionPage() {
  return <><SiteHeader /><main className="page-shell"><Sidebar /><article className="main-content member-page"><h1>討論區</h1><p className="member-note">新版討論區正在整理中。舊站留言不會遷移，以保護原會員的隱私。</p></article></main><SiteFooter /></>;
}
