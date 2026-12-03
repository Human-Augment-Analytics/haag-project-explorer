import './page.css';
import ArticlePage from '../../components/ArticlePage';
import { loadContentPage } from '../../lib/page-content';

export const metadata = {
  title: 'PhD / Post-Doc (CLEAR) | Human-Augmented Analytics Group',
};

export default async function PhdPostdocPage() {
  const data = await loadContentPage('phd-postdoc');
  return <ArticlePage data={data} navCurrent="phd" breadcrumb="PhD / Post-Doc (CLEAR)" />;
}
