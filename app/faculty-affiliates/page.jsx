import './page.css';
import ArticlePage from '../../components/ArticlePage';
import { loadContentPage } from '../../lib/page-content';

export const metadata = {
  title: 'Faculty Affiliates (FATE) | Human-Augmented Analytics Group',
};

export default async function FacultyAffiliatesPage() {
  const data = await loadContentPage('faculty-affiliates');
  return <ArticlePage data={data} navCurrent="faculty" breadcrumb="Faculty Affiliates" />;
}
