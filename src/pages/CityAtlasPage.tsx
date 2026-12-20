import { PageMeta } from '../components/seo/PageMeta';
import { DistrictExplorer } from './DistrictExplorer';
import './orbital.css';

export function CityAtlasPage() {
  return (
    <div className="orbital">
      <PageMeta pageKey="cityAtlas" />
      <DistrictExplorer map />
    </div>
  );
}

export default CityAtlasPage;
