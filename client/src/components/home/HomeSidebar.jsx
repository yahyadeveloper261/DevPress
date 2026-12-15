
import TrendingArticles from "./TrendingArticles";

import TopWriters from "./TopWriters";

export default function HomeSidebar({
  
}) {
  return (
    <aside className="flex flex-col gap-6">

      <TrendingArticles />


      <TopWriters />

    </aside>
  );
}
