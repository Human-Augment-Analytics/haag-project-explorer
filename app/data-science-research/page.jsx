import './page.css';
import ArticlePage from '../../components/ArticlePage';
import { loadContentPage } from '../../lib/page-content';

export const metadata = {
  title: 'Research (FAIR-CS) | Human-Augmented Analytics Group',
};

export default async function DataScienceResearchPage() {
  const data = await loadContentPage('data-science-research');
  return <ArticlePage data={data} navCurrent="research" breadcrumb="Research (FAIR-CS)" />;
}
